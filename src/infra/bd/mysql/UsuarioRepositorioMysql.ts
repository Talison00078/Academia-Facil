import type { Pool, RowDataPacket } from 'mysql2/promise';

import {
  Usuario,
  type PerfilUsuario
} from '../../../dominio/entidades/Usuario';

import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

interface UsuarioRow extends RowDataPacket {
  id_usuario: string;
  nome: string;
  email: string;
  senha_hash: string;
  telefone: string;
  perfil: PerfilUsuario;
}

export class UsuarioRepositorioMysql
  implements UsuarioRepositorio {

  constructor(private readonly pool: Pool) {}

  async salvar(usuario: Usuario): Promise<void> {
    const dados = usuario.toPersistence();

    await this.pool.execute(
      `INSERT INTO USUARIO
      (id_usuario, nome, email, senha_hash, telefone, perfil)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.id,
        dados.nome,
        dados.email,
        dados.senhaHash,
        dados.telefone,
        dados.perfil
      ]
    );
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const [rows] = await this.pool.execute<UsuarioRow[]>(
      'SELECT * FROM USUARIO WHERE id_usuario = ?',
      [id]
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const [rows] = await this.pool.execute<UsuarioRow[]>(
      'SELECT * FROM USUARIO WHERE email = ?',
      [email]
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async listar(): Promise<Usuario[]> {
    const [rows] = await this.pool.execute<UsuarioRow[]>(
      'SELECT * FROM USUARIO ORDER BY nome'
    );

    return rows.map(row => this.paraEntidade(row));
  }

  async atualizar(usuario: Usuario): Promise<void> {
    const dados = usuario.toPersistence();

    await this.pool.execute(
      `UPDATE USUARIO
       SET nome = ?, email = ?, senha_hash = ?,
           telefone = ?, perfil = ?
       WHERE id_usuario = ?`,
      [
        dados.nome,
        dados.email,
        dados.senhaHash,
        dados.telefone,
        dados.perfil,
        dados.id
      ]
    );
  }

  private paraEntidade(row: UsuarioRow): Usuario {
    return Usuario.fromPersistence({
      id: row.id_usuario,
      nome: row.nome,
      email: row.email,
      senhaHash: row.senha_hash,
      telefone: row.telefone,
      perfil: row.perfil
    });
  }
}