import * as jwt from 'jsonwebtoken';

import type { TokenVerificador } from
  '../../aplicacao/portas/TokenVerificador';

import type { TokenPayload } from
  '../../aplicacao/portas/TokenGerador';

import type { PerfilUsuario } from
  '../../dominio/entidades/Usuario';

export class JwtTokenVerificador implements TokenVerificador {

  constructor(
    private readonly secret: string
  ) {}

  verificar(token: string): TokenPayload | null {

    try {
      const payload = jwt.verify(token, this.secret, {
        algorithms: ['HS256']
      });

      if (
        typeof payload === 'string' ||
        typeof payload.sub !== 'string' ||
        typeof payload.exp !== 'number'
      ) {
        return null;
      }

      const perfis: PerfilUsuario[] = [
        'ADMIN',
        'GERENTE',
        'FUNCIONARIO',
        'INSTRUTOR',
        'ALUNO'
      ];

      if (!perfis.includes(payload.perfil)) {
        return null;
      }

      return {
        id: payload.sub,
        perfil: payload.perfil
      };

    } catch {
      return null;
    }
  }
}