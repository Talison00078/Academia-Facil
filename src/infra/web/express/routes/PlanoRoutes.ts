import { Router } from 'express';
import { PlanoControle } from '../controle/PlanoControle';

export function criarPlanoRoutes(controle: PlanoControle): Router {
  const router = Router();

  router.post('/planos', controle.criar);
  router.get('/planos', controle.listar);
  router.get('/planos/:id', controle.buscar);
  router.put('/planos/:id', controle.atualizar);

  return router;
}