import express, {
  type ErrorRequestHandler,
  type Router,
} from 'express';
import { ErroValidacao } from '../../../dominio/shared/validacoes';

function isBadRequestBody(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    error.status === 400
  );
}

export class ApiExpress {
  private readonly app = express();

  constructor(router: Router) {
    this.app.use(express.json());
    this.app.use(router);

    const tratarErro: ErrorRequestHandler = (error, _req, res, _next) => {
      if (error instanceof ErroValidacao || isBadRequestBody(error)) {
        const mensagem =
          error instanceof Error ? error.message : 'Corpo JSON inválido.';
        res.status(400).json({ erro: mensagem });
        return;
      }

      console.error(error);
      res.status(500).json({ erro: 'Erro interno do servidor.' });
    };
    this.app.use(tratarErro);
  }

  listen(porta: number): void {
    // A rota não tem autenticação ainda; aceite conexões somente nesta máquina.
    this.app.listen(porta, '127.0.0.1');
  }
}
