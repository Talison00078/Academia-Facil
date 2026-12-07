import 'dotenv/config';

import {
  router,
  matriculaScheduler,
  mensalidadeScheduler
} from './config/composition-root';

import { ApiExpress } from './infra/web/express/ApiExpress';

const porta = Number(process.env.PORT ?? '3000');

if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  throw new Error('PORT deve ser uma porta válida');
}

async function iniciar(): Promise<void> {

  // Inicializar os agendadores
  await matriculaScheduler.iniciar();
  await mensalidadeScheduler.iniciar();

  // Inicializar a API
  const api = new ApiExpress(router);

  api.listen(porta);

  console.log(`API iniciada na porta ${porta}`);
}

iniciar().catch((erro) => {
  console.error('Erro ao inicializar a aplicação:', erro);
  process.exit(1);
});