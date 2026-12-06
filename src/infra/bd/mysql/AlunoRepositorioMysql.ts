import type { Pool, RowDataPacket } from 'mysql2/promise';

import { Aluno } from '../../../dominio/entidades/Aluno';

import type { AlunoRepositorio } from '../../../dominio/repositorios/AlunoRepositorio';

interface AlunoRow extends RowDataPacket {
  id_aluno: string;
  id_usuario: string;
  cpf: string;
  data_nascimento: string;
}

export class AlunoRepositorioMysql implements AlunoRepositorio {

  constructor(private readonly pool: Pool) {}

  async salvar(aluno: Aluno): Promise<void> {
    const dados = aluno.toPersistence();

    await this.pool.execute(
      `INSERT INTO ALUNO
        (id_aluno, id_usuario, cpf, data_nascimento)
       VALUES (?, ?, ?, ?)`,
      [
        dados.id,
        dados.usuarioId,
        dados.cpf,
        dados.dataNascimento.toISOString().slice(0, 10)
      ]
    );
  }

  async buscarPorId(id: string): Promise<Aluno | null> {
    const [rows] = await this.pool.execute<AlunoRow[]>(
      `SELECT id_aluno, id_usuario, cpf,
        DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento
       FROM ALUNO
       WHERE id_aluno = ?`,
      [id]
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async buscarPorUsuario(idUsuario: string): Promise<Aluno | null> {
    const [rows] = await this.pool.execute<AlunoRow[]>(
      `SELECT id_aluno, id_usuario, cpf,
        DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento
       FROM ALUNO
       WHERE id_usuario = ?`,
      [idUsuario]
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async buscarPorCpf(cpf: string): Promise<Aluno | null> {
    const [rows] = await this.pool.execute<AlunoRow[]>(
      `SELECT id_aluno, id_usuario, cpf,
        DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento
       FROM ALUNO
       WHERE cpf = ?`,
      [cpf]
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async listar(): Promise<Aluno[]> {
    const [rows] = await this.pool.execute<AlunoRow[]>(
      `SELECT id_aluno, id_usuario, cpf,
        DATE_FORMAT(data_nascimento, '%Y-%m-%d') AS data_nascimento
       FROM ALUNO`
    );

    return rows.map(row => this.paraEntidade(row));
  }

  async atualizar(aluno: Aluno): Promise<void> {
    const dados = aluno.toPersistence();

    await this.pool.execute(
      `UPDATE ALUNO
       SET cpf = ?, data_nascimento = ?
       WHERE id_aluno = ?`,
      [
        dados.cpf,
        dados.dataNascimento.toISOString().slice(0, 10),
        dados.id
      ]
    );
  }

  private paraEntidade(row: AlunoRow): Aluno {
    return Aluno.fromPersistence({
      id: row.id_aluno,
      usuarioId: row.id_usuario,
      cpf: row.cpf,
      dataNascimento: new Date(
        `${row.data_nascimento}T00:00:00Z`
      )
    });
  }
}