import * as jwt from 'jsonwebtoken';

import type {
  TokenGerador,
  TokenPayload
} from '../../aplicacao/portas/TokenGerador';

export class JwtTokenGerador implements TokenGerador {

  constructor(
    private readonly secret: string
  ) {
    if (Buffer.byteLength(secret, 'utf8') < 32) {
      throw new Error('JWT_SECRET inválido ou insuficiente.');
    }
  }

  gerar(payload: TokenPayload): string {

    return jwt.sign(
      {
        perfil: payload.perfil
      },
      this.secret,
      {
        subject: payload.id,
        algorithm: 'HS256',
        expiresIn: '1h'
      }
    );
  }
}