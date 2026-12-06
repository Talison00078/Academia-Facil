import { Router } from 'express';

import { PlanoControle } from '../controle/PlanoControle';
import { UsuarioControle } from '../controle/UsuarioControle';
import { AlunoControle } from '../controle/AlunoControle';

import { criarPlanoRoutes } from './PlanoRoutes';
import { criarUsuarioRoutes } from './UsuarioRoutes';
import { criarAlunoRoutes } from './AlunoRoutes';

import type { TokenVerificador } from '../../../../aplicacao/portas/TokenVerificador';
import type { UseCase } from '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

export function criarRoutes(
  planoControle: PlanoControle,
  usuarioControle: UsuarioControle,
  alunoControle: AlunoControle,
  tokenVerificador: TokenVerificador,
  buscarUsuario: UseCase<
    FindUsuarioInputDTO,
    FindUsuarioOutputDTO | null
  >
): Router {

  const router = Router();

  router.use(criarPlanoRoutes(
    planoControle,
    tokenVerificador,
    buscarUsuario
  ));

  router.use(criarUsuarioRoutes(
    usuarioControle,
    tokenVerificador,
    buscarUsuario
  ));

  router.use(criarAlunoRoutes(
    alunoControle,
    tokenVerificador,
    buscarUsuario
  ));

  return router;
}