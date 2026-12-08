import { criarRoutes } from '../infra/web/express/routes';

import { criarPlanoModule } from './modules/plano-module';
import { criarUsuarioModule } from './modules/usuario-module';
import { criarAlunoModule } from './modules/aluno-module';
import { criarMatriculaModule } from './modules/matricula-module';
import { criarMensalidadeModule } from './modules/mensalidade-module';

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
const pagamentoControle = criarPagamentoModule();

// Integração das rotas
export const router = criarRoutes(
  planoControle,
  usuarioModule.controle,
  alunoControle,
  matriculaModule.controle,
  mensalidadeModule.controle,
  pagamentoControle,
  tokenVerificador,
  usuarioModule.buscarUsuario
);

// Schedulers
export const matriculaScheduler = matriculaModule.scheduler;
export const mensalidadeScheduler = mensalidadeModule.scheduler;