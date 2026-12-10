import type {
  Pool,
  RowDataPacket,
  ResultSetHeader
} from 'mysql2/promise';

import {
  Pagamento,
  type FormaPagamento
} from '../../../dominio/entidades/Pagamento';

import {
  Mensalidade,
  type StatusMensalidade
} from '../../../dominio/entidades/Mensalidade';

import type {
  PagamentoRepositorio
} from '../../../dominio/repositorios/PagamentoRepositorio';

import {
  ErroValidacao
} from '../../../dominio/shared/validacoes';

import {
  dataReferenciaBrasilia
} from '../../../dominio/shared/datas';

interface PagamentoRow extends RowDataPacket {
  id_pagamento: string;
  id_mensalidade: string;
  valor: string | number;
  data_pagamento: string;
  forma_pagamento: FormaPagamento;
  comprovante_url: string | null;
}

interface MensalidadeRow extends RowDataPacket {
  id_mensalidade: string;
  id_matricula: string;
  competencia: string;
  valor: string | number;
  data_vencimento: string;
  status: StatusMensalidade;
}

interface MatriculaRow extends RowDataPacket {
  id_matricula: string;
  status: string;
  data_matricula: string;
  data_vencimento: string;
}

export class PagamentoRepositorioMysql
  implements PagamentoRepositorio {

  constructor(
    private readonly pool: Pool
  ) {}

  private readonly selectBase = `
    SELECT
      id_pagamento,
      id_mensalidade,
      valor,
      DATE_FORMAT(
        data_pagamento, '%Y-%m-%d'
      ) AS data_pagamento,
      forma_pagamento,
      comprovante_url
    FROM PAGAMENTO
  `;

  async registrarComQuitacao(
    pagamento: Pagamento
  ): Promise<void> {

    const tx = await this.pool.getConnection();

    try {

      await tx.beginTransaction();

      const dados = pagamento.toPersistence();

      // Identificar a matrícula associada.

      const [referencias] = await tx.execute<RowDataPacket[]>(
        `
          SELECT id_matricula
          FROM MENSALIDADE
          WHERE id_mensalidade = ?
        `,
        [dados.mensalidadeId]
      );

      if (referencias.length === 0) {
        throw new ErroValidacao(
          'Mensalidade não encontrada.'
        );
      }

      const matriculaId = referencias[0].id_matricula;

      // Bloquear primeiro a matrícula.

      const [matriculas] = await tx.execute<MatriculaRow[]>(
        `
          SELECT
            id_matricula,
            status,
            DATE_FORMAT(
              data_matricula, '%Y-%m-%d'
            ) AS data_matricula,
            DATE_FORMAT(
              data_vencimento, '%Y-%m-%d'
            ) AS data_vencimento
          FROM MATRICULA
          WHERE id_matricula = ?
          FOR UPDATE
        `,
        [matriculaId]
      );

      const matricula = matriculas[0];

      if (!matricula) {
        throw new ErroValidacao(
          'Matrícula não encontrada.'
        );
      }

      // Bloquear a mensalidade.

      const [mensalidades] =
        await tx.execute<MensalidadeRow[]>(
          `
            SELECT
              id_mensalidade,
              id_matricula,
              DATE_FORMAT(
                competencia, '%Y-%m-%d'
              ) AS competencia,
              valor,
              DATE_FORMAT(
                data_vencimento, '%Y-%m-%d'
              ) AS data_vencimento,
              status
            FROM MENSALIDADE
            WHERE id_mensalidade = ?
              AND id_matricula = ?
            FOR UPDATE
          `,
          [dados.mensalidadeId, matriculaId]
        );

      const registro = mensalidades[0];

      if (!registro) {
        throw new ErroValidacao(
          'Mensalidade não encontrada.'
        );
      }

      const hoje = dataReferenciaBrasilia()
        .toISOString().slice(0, 10);

      const dataPagamento = dados.dataPagamento
        .toISOString().slice(0, 10);

      if (dataPagamento !== hoje) {
        throw new ErroValidacao(
          'A data de pagamento deve ser a data atual.'
        );
      }

      if (
        matricula.status !== 'ATIVA' ||
        matricula.data_matricula > hoje ||
        matricula.data_vencimento < hoje
      ) {
        throw new ErroValidacao(
          'A matrícula não está vigente.'
        );
      }

      // Reconstruir a entidade Mensalidade.

      const mensalidade = Mensalidade.fromPersistence({
        id: registro.id_mensalidade,
        matriculaId: registro.id_matricula,
        competencia: new Date(
          `${registro.competencia}T00:00:00Z`
        ),
        valor: Number(registro.valor),
        dataVencimento: new Date(
          `${registro.data_vencimento}T00:00:00Z`
        ),
        status: registro.status
      });

      if (dados.valor !== mensalidade.valor) {
        throw new ErroValidacao(
          'O valor pago deve corresponder ao valor integral da mensalidade.'
        );
      }

      // Aplicar a regra de negócio da entidade.

      mensalidade.marcarPaga();

      // Registrar o pagamento.

      await tx.execute(
        `
          INSERT INTO PAGAMENTO (
            id_pagamento,
            id_mensalidade,
            valor,
            data_pagamento,
            forma_pagamento,
            comprovante_url
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          dados.id,
          dados.mensalidadeId,
          dados.valor,
          dataPagamento,
          dados.formaPagamento,
          dados.comprovanteUrl
        ]
      );

      // Persistir a quitação da mensalidade.

      const [resultado] =
        await tx.execute<ResultSetHeader>(
          `
            UPDATE MENSALIDADE
            SET status = ?
            WHERE id_mensalidade = ?
              AND status IN ('PENDENTE', 'VENCIDA')
          `,
          [
            mensalidade.status,
            mensalidade.id
          ]
        );

      if (resultado.affectedRows !== 1) {
        throw new ErroValidacao(
          'Não foi possível quitar a mensalidade.'
        );
      }

      await tx.commit();

    } catch (erro) {

      await tx.rollback();

      if (
        typeof erro === 'object' &&
        erro !== null &&
        'code' in erro &&
        erro.code === 'ER_DUP_ENTRY' &&
        'message' in erro &&
        typeof erro.message === 'string' &&
        erro.message.includes('uq_pagamento_mensalidade')
      ) {
        throw new ErroValidacao(
          'Esta mensalidade já possui um pagamento.'
        );
      }

      throw erro;

    } finally {

      tx.release();

    }
  }

  async buscarPorId(
    id: string
  ): Promise<Pagamento | null> {

    const [rows] =
      await this.pool.execute<PagamentoRow[]>(
        `
          ${this.selectBase}
          WHERE id_pagamento = ?
        `,
        [id]
      );

    return rows.length > 0
      ? this.paraEntidade(rows[0])
      : null;
  }

  async buscarPorMensalidade(
    mensalidadeId: string
  ): Promise<Pagamento | null> {

    const [rows] =
      await this.pool.execute<PagamentoRow[]>(
        `
          ${this.selectBase}
          WHERE id_mensalidade = ?
        `,
        [mensalidadeId]
      );

    return rows.length > 0
      ? this.paraEntidade(rows[0])
      : null;
  }

  async listar(): Promise<Pagamento[]> {

    const [rows] =
      await this.pool.execute<PagamentoRow[]>(
        `
          ${this.selectBase}
          ORDER BY data_pagamento DESC
        `
      );

    return rows.map(
      row => this.paraEntidade(row)
    );
  }

  private paraEntidade(
    row: PagamentoRow
  ): Pagamento {

    return Pagamento.fromPersistence({
      id: row.id_pagamento,
      mensalidadeId: row.id_mensalidade,
      valor: Number(row.valor),
      dataPagamento: new Date(
        `${row.data_pagamento}T00:00:00Z`
      ),
      formaPagamento: row.forma_pagamento,
      comprovanteUrl: row.comprovante_url
    });
  }
}