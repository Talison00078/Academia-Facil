import { Router } from 'express';
import { PlanoControle } from '../controle/PlanoControle';
import { criarPlanoRoutes } from './PlanoRoutes';

export function criarRoutes(planoControle: PlanoControle): Router {
  const router = Router();
  router.use(criarPlanoRoutes(planoControle));
  return router;
}
