import type { Pool, RowDataPacket } from 'mysql2/promise';
import { Plano } from '../../../dominio/entidades/Plano';
import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';

interface PlanoRow extends RowDataPacket {
  id_plano: string;
  nome: string;
  valor: string | number;
  duracao_meses: number;
  ativo: number | boolean;
}

export class PlanoRepositorioMysql implements PlanoRepositorio {
  constructor(private readonly pool: Pool) {}

  // SALVAR PLANO
  async salvar(plano: Plano): Promise<void> {
    const dados = plano.toPersistence();

    await this.pool.execute(
      `INSERT INTO PLANO (id_plano, nome, valor, duracao_meses, ativo)
       VALUES (?, ?, ?, ?, ?)`,
      [
        dados.id,
        dados.nome,
        dados.valor,
        dados.duracaoMeses,
        dados.ativo,
      ],
    );
  }

  // BUSCAR POR ID
  async buscarPorId(id: string): Promise<Plano | null> {
    const [rows] = await this.pool.execute<PlanoRow[]>(
      `SELECT id_plano, nome, valor, duracao_meses, ativo
       FROM PLANO
       WHERE id_plano = ?`,
      [id],
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  // LISTAR PLANOS
  async listar(): Promise<Plano[]> {
    const [rows] = await this.pool.execute<PlanoRow[]>(
      `SELECT id_plano, nome, valor, duracao_meses, ativo
       FROM PLANO
       ORDER BY nome`,
    );

    return rows.map(row => this.paraEntidade(row));
  }

  // ATUALIZAR PLANO
  async atualizar(plano: Plano): Promise<void> {
    const dados = plano.toPersistence();

    await this.pool.execute(
      `UPDATE PLANO
       SET nome = ?,
           valor = ?,
           duracao_meses = ?,
           ativo = ?
       WHERE id_plano = ?`,
      [
        dados.nome,
        dados.valor,
        dados.duracaoMeses,
        dados.ativo,
        dados.id,
      ],
    );
  }

  // RECONSTRUIR ENTIDADE
  private paraEntidade(row: PlanoRow): Plano {
    const valor = Number(row.valor);

    if (!Number.isFinite(valor)) {
      throw new Error(`Valor inválido retornado para o plano ${row.id_plano}`);
    }

    // O MySQL pode devolver DECIMAL como string.
    return Plano.fromPersistence({
      id: row.id_plano,
      nome: row.nome,
      valor,
      duracaoMeses: Number(row.duracao_meses),
      ativo: Number(row.ativo) === 1,
    });
  }
}