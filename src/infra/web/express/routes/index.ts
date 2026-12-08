import { Router } from 'express';

import { PlanoControle } from '../controle/PlanoControle';
import { UsuarioControle } from '../controle/UsuarioControle';
import { AlunoControle } from '../controle/AlunoControle';
import { MatriculaControle } from '../controle/MatriculaControle';
import { MensalidadeControle } from '../controle/MensalidadeControle';
import { PagamentoControle } from '../controle/PagamentoControle';

import { criarPlanoRoutes } from './PlanoRoutes';
import { criarUsuarioRoutes } from './UsuarioRoutes';
import { criarAlunoRoutes } from './AlunoRoutes';
import { criarMatriculaRoutes } from './MatriculaRoutes';
import { criarMensalidadeRoutes } from './MensalidadeRoutes';
import { criarPagamentoRoutes } from './PagamentoRoutes';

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

export function criarRoutes(
  planoControle: PlanoControle,
  usuarioControle: UsuarioControle,
  alunoControle: AlunoControle,
  matriculaControle: MatriculaControle,
  mensalidadeControle: MensalidadeControle,
  pagamentoControle: PagamentoControle,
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

  router.use(criarMatriculaRoutes(
    matriculaControle,
    tokenVerificador,
    buscarUsuario
  ));

  router.use(criarMensalidadeRoutes(
    mensalidadeControle,
    tokenVerificador,
    buscarUsuario
  ));

  router.use(criarPagamentoRoutes(
    pagamentoControle,
    tokenVerificador,
    buscarUsuario
  ));

  return router;
}