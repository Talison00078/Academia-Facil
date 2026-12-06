import type { Request, Response, NextFunction } from 'express';

import type { UseCase } from '../../../../aplicacao/usecase/UseCase';

import type {
  CreateAlunoInputDTO,
  CreateAlunoOutputDTO
} from '../../../../aplicacao/dto/aluno/CreateAlunoDTO';

import type {
  FindAlunoInputDTO,
  FindAlunoOutputDTO
} from '../../../../aplicacao/dto/aluno/FindAlunoDTO';

import type {
  ListAlunoOutputDTO
} from '../../../../aplicacao/dto/aluno/ListAlunoDTO';

import type {
  UpdateAlunoInputDTO,
  UpdateAlunoOutputDTO
} from '../../../../aplicacao/dto/aluno/UpdateAlunoDTO';

export class AlunoControle {

  constructor(
    private readonly createAluno: UseCase<
      CreateAlunoInputDTO, CreateAlunoOutputDTO
    >,

    private readonly findAluno: UseCase<
      FindAlunoInputDTO, FindAlunoOutputDTO | null
    >,

    private readonly listAluno: UseCase<
      void, ListAlunoOutputDTO
    >,

    private readonly updateAluno: UseCase<
      UpdateAlunoInputDTO, UpdateAlunoOutputDTO | null
    >
  ) {}

  criar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { idUsuario, cpf, dataNascimento } = req.body ?? {};

      if (
        typeof idUsuario !== 'string' ||
        typeof cpf !== 'string' ||
        typeof dataNascimento !== 'string'
      ) {
        res.status(400).json({ erro: 'Dados inválidos' });
        return;
      }

      const resultado = await this.createAluno.execute({
        idUsuario,
        cpf,
        dataNascimento
      });

      res.status(201).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  buscar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id;

      if (typeof id !== 'string' || !id.trim()) {
        res.status(400).json({ erro: 'ID inválido' });
        return;
      }

      const resultado = await this.findAluno.execute({
            id: id.trim()
        });

      if (!resultado) {
        res.status(404).json({ erro: 'Aluno não encontrado' });
        return;
      }

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  listar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const resultado = await this.listAluno.execute();

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  atualizar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = req.params.id;
      const { cpf, dataNascimento } = req.body ?? {};

      if (
        typeof id !== 'string' ||
        !id.trim() ||
        typeof cpf !== 'string' ||
        typeof dataNascimento !== 'string'
      ) {
        res.status(400).json({ erro: 'Dados inválidos' });
        return;
      }

      const resultado = await this.updateAluno.execute({
            id: id.trim(),
            cpf,
            dataNascimento
        });

      if (!resultado) {
        res.status(404).json({ erro: 'Aluno não encontrado' });
        return;
      }

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };
}