import type { NextFunction, Request, Response } from 'express';
import type { CreatePlanoInputDTO } from '../../../../aplicacao/dto/plano/CreatePlanoInputDTO';
import { CreatePlano } from '../../../../aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../../../../aplicacao/usecase/plano/ListPlano';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class PlanoControle {
  constructor(
    private readonly createPlano: CreatePlano,
    private readonly listPlano: ListPlano,
  ) {}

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

    // O controller converte HTTP para DTO; ele não decide regras do plano.
    try {
      const resultado = await this.createPlano.execute(input);
      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  };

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
}
