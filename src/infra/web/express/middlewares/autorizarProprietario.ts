import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type { TokenPayload } from
  '../../../../aplicacao/portas/TokenGerador';

import type { PerfilUsuario } from
  '../../../../dominio/entidades/Usuario';

export function autorizarProprietario(
  ...perfisPermitidos: PerfilUsuario[]
) {

  return (
    req: Request,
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

    if (
      usuario.id !== req.params.id &&
      !perfisPermitidos.includes(usuario.perfil)
    ) {
      res.status(403).json({
        erro: 'Acesso negado.'
      });
      return;
    }

    next();
  };
}