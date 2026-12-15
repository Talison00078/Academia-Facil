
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

    const host = exigirVariavel('MYSQL_HOST');

    const ambienteLocal =
      process.env.NODE_ENV !== 'production' &&
      ['localhost', '127.0.0.1', '::1'].includes(host);

    this.pool = createPool({
      host,
      port,
      user: exigirVariavel('MYSQL_USER'),
      password: process.env.MYSQL_PASSWORD ?? '',
      database: exigirVariavel('MYSQL_DATABASE'),
      waitForConnections: true,
      connectionLimit: 10,
      allowPublicKeyRetrieval: ambienteLocal,
    });
  }
}
