import { Router } from 'express';

import { PlanoControle } from '../controle/PlanoControle';
import { UsuarioControle } from '../controle/UsuarioControle';

import { criarPlanoRoutes } from './PlanoRoutes';
import { criarUsuarioRoutes } from './UsuarioRoutes';

import type { TokenVerificador } from
  '../../../../aplicacao/portas/TokenVerificador';

import type { UseCase } from
  '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

export function criarRoutes(
  planoControle: PlanoControle,
  usuarioControle: UsuarioControle,
  tokenVerificador: TokenVerificador,
  buscarUsuario: UseCase<
    FindUsuarioInputDTO,
    FindUsuarioOutputDTO | null
  >
): Router {

  const router = Router();

  router.use(
    criarPlanoRoutes(
      planoControle,
      tokenVerificador,
      buscarUsuario
    )
  );

  router.use(
    criarUsuarioRoutes(
      usuarioControle,
      tokenVerificador,
      buscarUsuario
    )
  );

  return router;
}