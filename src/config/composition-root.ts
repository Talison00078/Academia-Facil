import { criarRoutes } from '../infra/web/express/routes';
import { criarPlanoModule } from './modules/plano-module';

// O modo demo não tem autenticação; não permita expor as rotas em produção.
if (process.env.NODE_ENV === 'production') {
  throw new Error(
    'A API de planos está sem autenticação e só pode rodar em modo local de demonstração.',
  );
}

const planoControle = criarPlanoModule();
export const router = criarRoutes(planoControle);
