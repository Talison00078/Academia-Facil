import { Router } from 'express';

import { AlunoControle } from '../controle/AlunoControle';

import type { TokenVerificador } from '../../../../aplicacao/portas/TokenVerificador';

import type { UseCase } from '../../../../aplicacao/usecase/UseCase';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';

import { criarAutenticacao } from '../middlewares/autenticar';
import { autorizar } from '../middlewares/autorizar';

export function criarAlunoRoutes(
  controle: AlunoControle,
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
    '/alunos',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.criar
  );

  router.get(
    '/alunos',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.listar
  );

  router.get(
    '/alunos/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.buscar
  );

  router.put(
    '/alunos/:id',
    autenticar,
    autorizar('ADMIN', 'GERENTE'),
    controle.atualizar
  );

  return router;
}