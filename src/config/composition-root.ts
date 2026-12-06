import { criarRoutes } from '../infra/web/express/routes';

import { criarPlanoModule } from './modules/plano-module';
import { criarUsuarioModule } from './modules/usuario-module';
import { criarAlunoModule } from './modules/aluno-module';

import { JwtTokenVerificador } from '../infra/seguranca/JwtTokenVerificador';

if (process.env.NODE_ENV === 'production') {
  throw new Error('A API ainda está restrita ao ambiente local.');
}

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error('JWT_SECRET não configurado.');
}

const tokenVerificador = new JwtTokenVerificador(secret);

const planoControle = criarPlanoModule();
const usuarioModule = criarUsuarioModule(secret);
const alunoControle = criarAlunoModule();

export const router = criarRoutes(
  planoControle,
  usuarioModule.controle,
  alunoControle,
  tokenVerificador,
  usuarioModule.buscarUsuario
);