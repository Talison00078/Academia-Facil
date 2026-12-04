import 'dotenv/config';
import { router } from './config/composition-root';
import { ApiExpress } from './infra/web/express/ApiExpress';

const porta = Number(process.env.PORT ?? '3000');

if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
  throw new Error('PORT deve ser uma porta válida');
}

const api = new ApiExpress(router);

api.listen(porta);

console.log(`API iniciada na porta ${porta}`);