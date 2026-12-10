
import 'dotenv/config';

import { randomUUID } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { RowDataPacket } from 'mysql2';

import { MysqlConexao } from '../src/infra/bd/mysql/MysqlConexao';

function exigirVariavel(nome: string): string {
  const valor = process.env[nome];

  if (!valor?.trim()) {
    throw new Error(`Defina a variável ${nome} no arquivo .env`);
  }

  return valor.trim();
}

async function criarAdmin(): Promise<void> {
  const nome = exigirVariavel('ADMIN_NAME');
  const email = exigirVariavel('ADMIN_EMAIL').toLowerCase();
  const telefone = exigirVariavel('ADMIN_PHONE');
  const senha = exigirVariavel('ADMIN_PASSWORD');

  if (Buffer.byteLength(senha, 'utf8') > 72) {
    throw new Error('A senha deve possuir no máximo 72 bytes.');
  }

  const conexao = new MysqlConexao();

  try {
    const [usuarios] = await conexao.pool.execute<RowDataPacket[]>(
      `SELECT id_usuario, perfil
       FROM USUARIO
       WHERE email = ?`,
      [email]
    );

    if (usuarios.length > 0) {
      if (usuarios[0].perfil === 'ADMIN') {
        console.log('O administrador já existe. Nenhuma alteração foi feita.');
        return;
      }

      throw new Error(
        'Este e-mail já está cadastrado, mas não possui perfil ADMIN.'
      );
    }

    const senhaHash = await bcrypt.hash(senha, 12);

    await conexao.pool.execute(
      `INSERT INTO USUARIO
        (id_usuario, nome, email, senha_hash, telefone, perfil)
       VALUES (?, ?, ?, ?, ?, 'ADMIN')`,
      [
        randomUUID(),
        nome,
        email,
        senhaHash,
        telefone
      ]
    );

    console.log(`Administrador ${email} criado com sucesso!`);
  } finally {
    await conexao.pool.end();
  }
}

criarAdmin().catch((erro: unknown) => {
  console.error('Erro ao criar administrador:', erro);
  process.exitCode = 1;
});
