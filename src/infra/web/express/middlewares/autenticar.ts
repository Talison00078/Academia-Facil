import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type { TokenVerificador } from
  '../../../../aplicacao/portas/TokenVerificador';

import type { UseCase } from
  '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

export function criarAutenticacao(
  tokenVerificador: TokenVerificador,
  buscarUsuario: UseCase<
    FindUsuarioInputDTO,
    FindUsuarioOutputDTO | null
  >
) {

  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const authorization = req.headers.authorization;

      if (!authorization) {
        res.status(401).json({
          erro: 'Token não informado.'
        });
        return;
      }

      const partes = authorization.split(' ');

      if (
        partes.length !== 2 ||
        partes[0].toLowerCase() !== 'bearer' ||
        !partes[1]
      ) {
        res.status(401).json({
          erro: 'Formato de token inválido.'
        });
        return;
      }

      const payload =
        tokenVerificador.verificar(partes[1]);

      if (!payload) {
        res.status(401).json({
          erro: 'Token inválido ou expirado.'
        });
        return;
      }

      const usuario = await buscarUsuario.execute({
        id: payload.id
      });

      if (!usuario) {
        res.status(401).json({
          erro: 'Usuário não encontrado.'
        });
        return;
      }

      res.locals.usuario = {
        id: usuario.id,
        perfil: usuario.perfil
      };

      next();

    } catch (error) {
      next(error);
    }
  };
}