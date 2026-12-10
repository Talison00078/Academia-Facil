import { Router } from 'express';

import { PlanoControle } from '../controle/PlanoControle';
import { UsuarioControle } from '../controle/UsuarioControle';
import { AlunoControle } from '../controle/AlunoControle';
import { MatriculaControle } from '../controle/MatriculaControle';
import { MensalidadeControle } from '../controle/MensalidadeControle';
<<<<<<< HEAD
import { ModulosControle } from '../controle/ModulosControle';
=======
import { PagamentoControle } from '../controle/PagamentoControle';
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575

import { criarPlanoRoutes } from './PlanoRoutes';
import { criarUsuarioRoutes } from './UsuarioRoutes';
import { criarAlunoRoutes } from './AlunoRoutes';
import { criarMatriculaRoutes } from './MatriculaRoutes';
import { criarMensalidadeRoutes } from './MensalidadeRoutes';
<<<<<<< HEAD
import { criarModulosRoutes } from './ModulosRoutes';
=======
import { criarPagamentoRoutes } from './PagamentoRoutes';
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575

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
<<<<<<< HEAD
  modulosControle: ModulosControle,
=======
  pagamentoControle: PagamentoControle,
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575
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

<<<<<<< HEAD
  router.use(criarModulosRoutes(
    modulosControle,
=======
  router.use(criarPagamentoRoutes(
    pagamentoControle,
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575
    tokenVerificador,
    buscarUsuario
  ));

  return router;
}