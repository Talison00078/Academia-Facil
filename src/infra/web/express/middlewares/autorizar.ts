import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type { PerfilUsuario } from
  '../../../../dominio/entidades/Usuario';

import type { TokenPayload } from
  '../../../../aplicacao/portas/TokenGerador';

export function autorizar(...perfis: PerfilUsuario[]) {

  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {

    const usuario = res.locals.usuario as
      TokenPayload | undefined;

    if (!usuario) {
      res.status(401).json({
        erro: 'Usuário não autenticado.'
      });
      return;
    }

    if (!perfis.includes(usuario.perfil)) {
      res.status(403).json({
        erro: 'Acesso negado.'
      });
      return;
    }

    next();
  };
}