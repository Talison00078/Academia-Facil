import { criarRoutes } from '../infra/web/express/routes';

import { criarPlanoModule } from './modules/plano-module';
import { criarUsuarioModule } from './modules/usuario-module';
import { criarAlunoModule } from './modules/aluno-module';
import { criarMatriculaModule } from './modules/matricula-module';
import { criarMensalidadeModule } from './modules/mensalidade-module';
import { criarModulosModule } from './modules/modulos-module';

import { JwtTokenVerificador } from '../infra/seguranca/JwtTokenVerificador';
import { criarPagamentoModule } from './modules/pagamento-module';

if (process.env.NODE_ENV === 'production') {
  throw new Error(
    'A API ainda está restrita ao ambiente local.'
  );
}

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error('JWT_SECRET não configurado.');
}

const tokenVerificador = new JwtTokenVerificador(secret);

// Módulos
const planoControle = criarPlanoModule();
const usuarioModule = criarUsuarioModule(secret);
const alunoControle = criarAlunoModule();
const matriculaModule = criarMatriculaModule();
const mensalidadeModule = criarMensalidadeModule();
<<<<<<< HEAD
const modulosControle = criarModulosModule();
=======
const pagamentoControle = criarPagamentoModule();
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575

// Integração das rotas
export const router = criarRoutes(
  planoControle,
  usuarioModule.controle,
  alunoControle,
  matriculaModule.controle,
  mensalidadeModule.controle,
<<<<<<< HEAD
  modulosControle,
=======
  pagamentoControle,
>>>>>>> 924e7dc413268427d03ed7a9000f9abc62fbe575
  tokenVerificador,
  usuarioModule.buscarUsuario
);

// Schedulers
export const matriculaScheduler = matriculaModule.scheduler;
export const mensalidadeScheduler = mensalidadeModule.scheduler;