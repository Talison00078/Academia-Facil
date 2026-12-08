import { Router } from 'express';

import { PagamentoControle } from '../controle/PagamentoControle';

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

export function criarPagamentoRoutes(
  controle: PagamentoControle,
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
    '/pagamentos',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.criar
  );

  router.get(
    '/pagamentos',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.listar
  );

  router.get(
    '/pagamentos/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.buscar
  );

  return router;
}