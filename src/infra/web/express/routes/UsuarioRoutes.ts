import { Router } from 'express';

import { UsuarioControle } from
  '../controle/UsuarioControle';

import type { TokenVerificador } from
  '../../../../aplicacao/portas/TokenVerificador';

import { criarAutenticacao } from
  '../middlewares/autenticar';

import { autorizar } from
  '../middlewares/autorizar';

import { autorizarProprietario } from
  '../middlewares/autorizarProprietario';

import type { UseCase } from
  '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

export function criarUsuarioRoutes(
  controle: UsuarioControle,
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

  // Rotas públicas
  router.post('/login', controle.login);
  router.post('/usuarios', controle.criar);

  // Rotas protegidas
  router.get(
    '/usuarios',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.listar
  );

  router.get(
    '/usuarios/:id',
    autenticar,
    autorizarProprietario('ADMIN', 'GERENTE'),
    controle.buscar
  );

  router.put(
    '/usuarios/:id',
    autenticar,
    autorizarProprietario(),
    controle.atualizar
  );

  router.patch(
    '/usuarios/:id/senha',
    autenticar,
    autorizarProprietario(),
    controle.alterarSenha
  );

  return router;
}