import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import type {
  FindMatriculaInputDTO,
  FindMatriculaOutputDTO
} from '../../dto/matricula/FindMatriculaDTO';

import type { UseCase } from '../UseCase';

export class FindMatricula implements UseCase<
  FindMatriculaInputDTO,
  FindMatriculaOutputDTO | null
> {

  constructor(
    private readonly matriculaRepositorio: MatriculaRepositorio
  ) {}

  async execute(
    input: FindMatriculaInputDTO
  ): Promise<FindMatriculaOutputDTO | null> {

    const matricula =
      await this.matriculaRepositorio.buscarPorId(input.id);

    if (!matricula) {
      return null;
    }

    return {
      id: matricula.id,
      idAluno: matricula.alunoId,
      idPlano: matricula.planoId,
      dataMatricula: matricula.dataMatricula.toISOString().slice(0, 10),
      dataVencimento: matricula.dataVencimento.toISOString().slice(0, 10),
      valorContratado: matricula.valorContratado,
      status: matricula.status
    };
  }
}