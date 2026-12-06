import { Router } from 'express';

import { PlanoControle } from '../controle/PlanoControle';

import type { TokenVerificador } from
  '../../../../aplicacao/portas/TokenVerificador';

import { criarAutenticacao } from
  '../middlewares/autenticar';

import { autorizar } from
  '../middlewares/autorizar';

import type { UseCase } from
  '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

export function criarPlanoRoutes(
  controle: PlanoControle,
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
    '/planos',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.criar
  );

  router.get(
    '/planos',
    autenticar,
    controle.listar
  );

  router.get(
    '/planos/:id',
    autenticar,
    controle.buscar
  );

  router.put(
    '/planos/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.atualizar
  );

  return router;
}