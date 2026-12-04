import { createPool, type Pool } from 'mysql2/promise';

function exigirVariavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`Defina a variável de ambiente ${nome}`);
  }
  return valor;
}

export class MysqlConexao {
  readonly pool: Pool;

  constructor() {
    const port = Number(process.env.MYSQL_PORT ?? '3306');
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('MYSQL_PORT deve ser uma porta válida');
    }

    // Um pool é compartilhado pelo repositório, em vez de abrir uma conexão por consulta.
    this.pool = createPool({
      host: exigirVariavel('MYSQL_HOST'),
      port,
      user: exigirVariavel('MYSQL_USER'),
      password: exigirVariavel('MYSQL_PASSWORD'),
      database: exigirVariavel('MYSQL_DATABASE'),
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
}
