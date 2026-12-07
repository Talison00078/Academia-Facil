import { Router } from 'express';

import { MatriculaControle } from '../controle/MatriculaControle';

import type {
  TokenVerificador
} from '../../../../aplicacao/portas/TokenVerificador';

import type {
  UseCase
} from '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

import { criarAutenticacao } from '../middlewares/autenticar';
import { autorizar } from '../middlewares/autorizar';

export function criarMatriculaRoutes(
  controle: MatriculaControle,
  tokenVerificador: TokenVerificador,
  buscarUsuario: UseCase<
    FindUsuarioInputDTO,
    FindUsuarioOutputDTO | null
  >
): Router {

  const router = Router();

  const autenticar = criarAutenticacao(
    tokenVerificador,
    buscarUsuario
  );

  router.post(
    '/matriculas',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.criar
  );

  router.get(
    '/matriculas',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.listar
  );

  router.get(
    '/matriculas/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.buscar
  );

  router.patch(
    '/matriculas/:id/cancelar',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.cancelar
  );

  return router;
}