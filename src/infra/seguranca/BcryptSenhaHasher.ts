import * as bcrypt from 'bcrypt';

import type { SenhaHasher } from
  '../../aplicacao/portas/SenhaHasher';

import { ErroValidacao } from
  '../../dominio/shared/validacoes';

export class BcryptSenhaHasher implements SenhaHasher {

  async gerarHash(senha: string): Promise<string> {

    if (Buffer.byteLength(senha, 'utf8') > 72) {
      throw new ErroValidacao(
        'A senha deve possuir no máximo 72 bytes.'
      );
    }

    return bcrypt.hash(senha, 12);
  }

  async comparar(
    senha: string,
    hash: string
  ): Promise<boolean> {

    if (Buffer.byteLength(senha, 'utf8') > 72) {
      return false;
    }

    return bcrypt.compare(senha, hash);
  }
}