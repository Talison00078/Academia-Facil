import {
    Pool,
    RowDataPacket,
    ResultSetHeader
} from 'mysql2/promise';

import {
    Mensalidade,
    StatusMensalidade
} from '../../../dominio/entidades/Mensalidade';

import {
    MensalidadeRepositorio
} from '../../../dominio/repositorios/MensalidadeRepositorio';

import {
    ErroValidacao
} from '../../../dominio/shared/validacoes';

interface MensalidadeRow extends RowDataPacket {
    id_mensalidade: string;
    id_matricula: string;
    competencia: string;
    valor: string | number;
    data_vencimento: string;
    status: StatusMensalidade;
}

export class MensalidadeRepositorioMysql
    implements MensalidadeRepositorio {

    constructor(
        private readonly pool: Pool
    ) {}

    private readonly selectBase = `
        SELECT
            id_mensalidade,
            id_matricula,
            DATE_FORMAT(competencia, '%Y-%m-%d') AS competencia,
            valor,
            DATE_FORMAT(data_vencimento, '%Y-%m-%d') AS data_vencimento,
            status
        FROM MENSALIDADE
    `;

    async salvar(mensalidade: Mensalidade): Promise<void> {

        const dados = mensalidade.toPersistence();

        await this.pool.execute(
            `INSERT INTO MENSALIDADE (
                id_mensalidade,
                id_matricula,
                competencia,
                valor,
                data_vencimento,
                status
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                dados.id,
                dados.matriculaId,
                dados.competencia.toISOString().slice(0, 10),
                dados.valor,
                dados.dataVencimento.toISOString().slice(0, 10),
                dados.status
            ]
        );
    }

    async buscarPorId(id: string): Promise<Mensalidade | null> {

        const [rows] = await this.pool.execute<MensalidadeRow[]>(
            `${this.selectBase} WHERE id_mensalidade = ?`,
            [id]
        );

        return rows.length
            ? this.paraEntidade(rows[0])
            : null;
    }

    async buscarPorCompetencia(
        matriculaId: string,
        competencia: Date
    ): Promise<Mensalidade | null> {

        const [rows] = await this.pool.execute<MensalidadeRow[]>(
            `${this.selectBase}
             WHERE id_matricula = ?
             AND competencia = ?`,
            [
                matriculaId,
                competencia.toISOString().slice(0, 10)
            ]
        );

        return rows.length
            ? this.paraEntidade(rows[0])
            : null;
    }

    async buscarPagaAtualPorMatricula(
        matriculaId: string
    ): Promise<Mensalidade | null> {
        const [rows] = await this.pool.execute<MensalidadeRow[]>(
            `${this.selectBase}
             WHERE id_matricula = ?
             AND status = 'PAGA'
             ORDER BY competencia DESC
             LIMIT 1`,
            [matriculaId]
        );

        return rows.length
            ? this.paraEntidade(rows[0])
            : null;
    }

    async listarPorMatricula(
        matriculaId: string
    ): Promise<Mensalidade[]> {

        const [rows] = await this.pool.execute<MensalidadeRow[]>(
            `${this.selectBase}
             WHERE id_matricula = ?
             ORDER BY competencia DESC`,
            [matriculaId]
        );

        return rows.map(row => this.paraEntidade(row));
    }

    async listar(): Promise<Mensalidade[]> {

        const [rows] = await this.pool.execute<MensalidadeRow[]>(
            `${this.selectBase}
             ORDER BY data_vencimento DESC`
        );

        return rows.map(row => this.paraEntidade(row));
    }

    async atualizar(mensalidade: Mensalidade): Promise<void> {

        const dados = mensalidade.toPersistence();

        const [resultado] = await this.pool.execute<ResultSetHeader>(
            `UPDATE MENSALIDADE
             SET status = ?
             WHERE id_mensalidade = ?
             AND (
                 (status IN ('PENDENTE', 'VENCIDA')
                  AND ? IN ('PAGA', 'CANCELADA'))
                 OR
                 (status = 'PENDENTE' AND ? = 'VENCIDA')
             )`,
            [
                dados.status,
                dados.id,
                dados.status,
                dados.status
            ]
        );

        if (resultado.affectedRows !== 1) {
            throw new ErroValidacao(
                'A mensalidade foi modificada ou não permite esta operação.'
            );
        }
    }

    async marcarVencidas(
        dataReferencia: Date
    ): Promise<number> {

        const [resultado] = await this.pool.execute<ResultSetHeader>(
            `UPDATE MENSALIDADE
             SET status = 'VENCIDA'
             WHERE status = 'PENDENTE'
             AND data_vencimento < ?`,
            [
                dataReferencia.toISOString().slice(0, 10)
            ]
        );

        return resultado.affectedRows;
    }

    private paraEntidade(row: MensalidadeRow): Mensalidade {

        return Mensalidade.fromPersistence({
            id: row.id_mensalidade,
            matriculaId: row.id_matricula,
            competencia: new Date(
                `${row.competencia}T00:00:00Z`
            ),
            valor: Number(row.valor),
            dataVencimento: new Date(
                `${row.data_vencimento}T00:00:00Z`
            ),
            status: row.status
        });
    }
}