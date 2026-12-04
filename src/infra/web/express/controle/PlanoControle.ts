import type { NextFunction, Request, Response } from 'express';

import type { CreatePlanoInputDTO } from '../../../../aplicacao/dto/plano/CreatePlanoInputDTO';
import type { UpdatePlanoInputDTO } from '../../../../aplicacao/dto/plano/UpdatePlanoDTO';

import { CreatePlano } from '../../../../aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../../../../aplicacao/usecase/plano/ListPlano';
import { FindPlano } from '../../../../aplicacao/usecase/plano/FindPlano';
import { UpdatePlano } from '../../../../aplicacao/usecase/plano/UpdatePlano';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class PlanoControle {
  constructor(
    private readonly createPlano: CreatePlano,
    private readonly listPlano: ListPlano,
    private readonly findPlano: FindPlano,
    private readonly updatePlano: UpdatePlano,
  ) {}

  // CRIAR PLANO
  criar = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const body: unknown = req.body;

    if (
      !isRecord(body) ||
      typeof body.nome !== 'string' ||
      typeof body.valor !== 'number' ||
      typeof body.duracaoMeses !== 'number'
    ) {
      res.status(400).json({
        erro: 'Envie nome, valor numérico e duracaoMeses numérico.',
      });
      return;
    }

    const input: CreatePlanoInputDTO = {
      nome: body.nome,
      valor: body.valor,
      duracaoMeses: body.duracaoMeses,
    };

    try {
      const resultado = await this.createPlano.execute(input);
      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  // LISTAR PLANOS
  listar = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const resultado = await this.listPlano.execute(undefined);
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  // BUSCAR PLANO POR ID
  buscar = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const id = req.params.id;

    if (typeof id !== 'string' || !id.trim()) {
      res.status(400).json({
        erro: 'ID inválido.',
      });
      return;
    }

    try {
      const resultado = await this.findPlano.execute({ id });

      if (!resultado) {
        res.status(404).json({
          erro: 'Plano não encontrado.',
        });
        return;
      }

      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  // ATUALIZAR PLANO
  atualizar = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const id = req.params.id;
    const body: unknown = req.body;

    if (
      typeof id !== 'string' ||
      !id.trim() ||
      !isRecord(body) ||
      typeof body.nome !== 'string' ||
      typeof body.valor !== 'number' ||
      typeof body.duracaoMeses !== 'number' ||
      typeof body.ativo !== 'boolean'
    ) {
      res.status(400).json({
        erro: 'Dados inválidos para atualização.',
      });
      return;
    }

    const input: UpdatePlanoInputDTO = {
      id,
      nome: body.nome,
      valor: body.valor,
      duracaoMeses: body.duracaoMeses,
      ativo: body.ativo,
    };

    try {
      const resultado = await this.updatePlano.execute(input);

      if (!resultado) {
        res.status(404).json({
          erro: 'Plano não encontrado.',
        });
        return;
      }

      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}