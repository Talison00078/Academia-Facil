import type {
  Pool,
  RowDataPacket,
  ResultSetHeader
} from 'mysql2/promise';

import { ErroValidacao } from '../../../dominio/shared/validacoes';

import {
  Matricula,
  StatusMatricula
} from '../../../dominio/entidades/Matricula';

import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import { Mensalidade } from '../../../dominio/entidades/Mensalidade';

interface MatriculaRow extends RowDataPacket {
  id_matricula: string;
  id_aluno: string;
  id_plano: string;
  data_matricula: string;
  data_vencimento: string;
  valor_contratado: string | number;
  status: StatusMatricula;
}

export class MatriculaRepositorioMysql
  implements MatriculaRepositorio {

  constructor(private readonly pool: Pool) {}

  private readonly selectBase = `
    SELECT
      id_matricula,
      id_aluno,
      id_plano,
      DATE_FORMAT(data_matricula, '%Y-%m-%d') AS data_matricula,
      DATE_FORMAT(data_vencimento, '%Y-%m-%d') AS data_vencimento,
      valor_contratado,
      status
    FROM MATRICULA
  `;

  async salvar(matricula: Matricula): Promise<void> {

    const dados = matricula.toPersistence();

    await this.pool.execute(
      `INSERT INTO MATRICULA (
        id_matricula,
        id_aluno,
        id_plano,
        data_matricula,
        data_vencimento,
        valor_contratado,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.id,
        dados.alunoId,
        dados.planoId,
        dados.dataMatricula.toISOString().slice(0, 10),
        dados.dataVencimento.toISOString().slice(0, 10),
        dados.valorContratado,
        dados.status
      ]
    );
  }

  async salvarSubstituindoVencida(
    matricula: Matricula,
    vencida: Matricula | null,
    mensalidade: Mensalidade
): Promise<void> {

    const tx = await this.pool.getConnection();

    try {

        await tx.beginTransaction();

        const dados = matricula.toPersistence();
        const cobranca = mensalidade.toPersistence();

        if (cobranca.matriculaId !== dados.id) {
            throw new ErroValidacao(
                'A mensalidade não pertence à matrícula.'
            );
        }

        if (vencida) {

            const [resultado] =
                await tx.execute<ResultSetHeader>(
                    `UPDATE MATRICULA
                     SET status = 'VENCIDA'
                     WHERE id_matricula = ?
                     AND id_aluno = ?
                     AND status = 'ATIVA'
                     AND data_vencimento < ?`,
                    [
                        vencida.id,
                        dados.alunoId,
                        dados.dataMatricula.toISOString().slice(0, 10)
                    ]
                );

            if (resultado.affectedRows !== 1) {
                throw new ErroValidacao(
                    'A matrícula anterior foi modificada.'
                );
            }
        }

        // Persistir matrícula
        await tx.execute(
            `INSERT INTO MATRICULA (
                id_matricula,
                id_aluno,
                id_plano,
                data_matricula,
                data_vencimento,
                valor_contratado,
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                dados.id,
                dados.alunoId,
                dados.planoId,
                dados.dataMatricula.toISOString().slice(0, 10),
                dados.dataVencimento.toISOString().slice(0, 10),
                dados.valorContratado,
                dados.status
            ]
        );

        // Persistir mensalidade
        await tx.execute(
            `INSERT INTO MENSALIDADE (
                id_mensalidade,
                id_matricula,
                competencia,
                valor,
                data_vencimento,
                status
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                cobranca.id,
                cobranca.matriculaId,
                cobranca.competencia.toISOString().slice(0, 10),
                cobranca.valor,
                cobranca.dataVencimento.toISOString().slice(0, 10),
                cobranca.status
            ]
        );

        await tx.commit();

    } catch (error) {

        await tx.rollback();

        if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'ER_DUP_ENTRY' &&
            'message' in error &&
            typeof error.message === 'string' &&
            error.message.includes('uq_matricula_ativa')
        ) {
            throw new ErroValidacao(
                'O aluno já possui uma matrícula ativa.'
            );
        }

        throw error;

    } finally {

        tx.release();

    }
}

  async buscarPorId(id: string): Promise<Matricula | null> {

    const [rows] = await this.pool.execute<MatriculaRow[]>(
      `${this.selectBase}
       WHERE id_matricula = ?`,
      [id]
    );

    const row = rows[0];

    return row ? this.paraEntidade(row) : null;
  }

  async buscarAtivaPorAluno(
    alunoId: string
  ): Promise<Matricula | null> {

    const [rows] = await this.pool.execute<MatriculaRow[]>(
      `${this.selectBase}
       WHERE id_aluno = ?
       AND status = 'ATIVA'
       LIMIT 1`,
      [alunoId]
    );

    const row = rows[0];

    return row ? this.paraEntidade(row) : null;
  }

  async listarPorAluno(
    alunoId: string
  ): Promise<Matricula[]> {

    const [rows] = await this.pool.execute<MatriculaRow[]>(
      `${this.selectBase}
       WHERE id_aluno = ?
       ORDER BY data_matricula DESC`,
      [alunoId]
    );

    return rows.map(row => this.paraEntidade(row));
  }

  async listar(): Promise<Matricula[]> {

    const [rows] = await this.pool.execute<MatriculaRow[]>(
      `${this.selectBase}
       ORDER BY data_matricula DESC`
    );

    return rows.map(row => this.paraEntidade(row));
  }

  async atualizar(matricula: Matricula): Promise<void> {

    const dados = matricula.toPersistence();

    await this.pool.execute(
      `UPDATE MATRICULA
       SET status = ?
       WHERE id_matricula = ?`,
      [
        dados.status,
        dados.id
      ]
    );
  }

  async cancelarComMensalidades(
    matricula: Matricula
    ): Promise<void> {

      if (matricula.status !== 'CANCELADA') {
        throw new ErroValidacao(
          'A matrícula precisa estar cancelada.'
        );
      }

      const tx = await this.pool.getConnection();

      try {

        await tx.beginTransaction();

        const [resultado] = await tx.execute<ResultSetHeader>(
          `UPDATE MATRICULA
          SET status = 'CANCELADA'
          WHERE id_matricula = ?
          AND status IN ('ATIVA', 'VENCIDA')`,
          [matricula.id]
        );

        if (resultado.affectedRows !== 1) {
          throw new ErroValidacao(
            'A matrícula não pode ser cancelada.'
          );
        }

        await tx.execute(
          `UPDATE MENSALIDADE
          SET status = 'CANCELADA'
          WHERE id_matricula = ?
          AND status IN ('PENDENTE', 'VENCIDA')`,
          [matricula.id]
        );

        await tx.commit();

      } catch (error) {

        await tx.rollback();

        throw error;

      } finally {

        tx.release();

      }
    }

  async marcarVencidas(
    dataReferencia: Date
  ): Promise<number> {

    const data = dataReferencia.toISOString().slice(0, 10);

    const [resultado] = await this.pool.execute<ResultSetHeader>(
      `UPDATE MATRICULA
       SET status = 'VENCIDA'
       WHERE status = 'ATIVA'
       AND data_vencimento < ?`,
      [data]
    );

    return resultado.affectedRows;
  }

  private paraEntidade(row: MatriculaRow): Matricula {

    return Matricula.fromPersistence({
      id: row.id_matricula,
      alunoId: row.id_aluno,
      planoId: row.id_plano,

      dataMatricula: new Date(
        `${row.data_matricula}T00:00:00Z`
      ),

      dataVencimento: new Date(
        `${row.data_vencimento}T00:00:00Z`
      ),

      valorContratado: Number(row.valor_contratado),

      status: row.status
    });
  }
}