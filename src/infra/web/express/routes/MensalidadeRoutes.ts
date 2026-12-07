import { Router } from 'express';

import { MensalidadeControle } from '../controle/MensalidadeControle';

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

export function criarMensalidadeRoutes(
  controle: MensalidadeControle,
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

  router.get(
    '/mensalidades',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.listar
  );

  router.get(
    '/mensalidades/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.buscar
  );

  return router;
}