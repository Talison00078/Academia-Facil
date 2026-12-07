import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type {
  UseCase
} from '../../../../aplicacao/usecase/UseCase';

import type {
  CreateMatriculaInputDTO,
  CreateMatriculaOutputDTO
} from '../../../../aplicacao/dto/matricula/CreateMatriculaDTO';

import type {
  FindMatriculaInputDTO,
  FindMatriculaOutputDTO
} from '../../../../aplicacao/dto/matricula/FindMatriculaDTO';

import type {
  ListMatriculaOutputDTO
} from '../../../../aplicacao/dto/matricula/ListMatriculaDTO';

import type {
  CancelarMatriculaInputDTO,
  CancelarMatriculaOutputDTO
} from '../../../../aplicacao/dto/matricula/CancelarMatriculaDTO';

export class MatriculaControle {

  constructor(
    private readonly criarMatricula: UseCase<
      CreateMatriculaInputDTO,
      CreateMatriculaOutputDTO
    >,

    private readonly buscarMatricula: UseCase<
      FindMatriculaInputDTO,
      FindMatriculaOutputDTO | null
    >,

    private readonly listarMatriculas: UseCase<
      void,
      ListMatriculaOutputDTO
    >,

    private readonly cancelarMatricula: UseCase<
      CancelarMatriculaInputDTO,
      CancelarMatriculaOutputDTO | null
    >
  ) {}

  criar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const { idAluno, idPlano } = req.body ?? {};

      if (
        typeof idAluno !== 'string' ||
        typeof idPlano !== 'string' ||
        !idAluno.trim() ||
        !idPlano.trim()
      ) {
        res.status(400).json({
          erro: 'Dados inválidos.'
        });

        return;
      }

      const input: CreateMatriculaInputDTO = {
        idAluno: idAluno.trim(),
        idPlano: idPlano.trim()
      };

      const resultado =
        await this.criarMatricula.execute(input);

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

      const { id } = req.params;

      if (typeof id !== 'string' || !id.trim()) {
        res.status(400).json({
          erro: 'ID inválido.'
        });

        return;
      }

      const resultado =
        await this.buscarMatricula.execute({
          id: id.trim()
        });

      if (!resultado) {
        res.status(404).json({
          erro: 'Matrícula não encontrada.'
        });

        return;
      }

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  listar = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const resultado =
        await this.listarMatriculas.execute();

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };

  cancelar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const { id } = req.params;

      if (typeof id !== 'string' || !id.trim()) {
        res.status(400).json({
          erro: 'ID inválido.'
        });

        return;
      }

      const resultado =
        await this.cancelarMatricula.execute({
          id: id.trim()
        });

      if (!resultado) {
        res.status(404).json({
          erro: 'Matrícula não encontrada.'
        });

        return;
      }

      res.status(200).json(resultado);

    } catch (error) {
      next(error);
    }
  };
}