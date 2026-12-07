import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import type {
  CancelarMatriculaInputDTO,
  CancelarMatriculaOutputDTO
} from '../../dto/matricula/CancelarMatriculaDTO';

import type { UseCase } from '../UseCase';

export class CancelarMatricula implements UseCase<
  CancelarMatriculaInputDTO,
  CancelarMatriculaOutputDTO | null
> {

  constructor(
    private readonly repositorio: MatriculaRepositorio
  ) {}

  async execute(
    input: CancelarMatriculaInputDTO
  ): Promise<CancelarMatriculaOutputDTO | null> {

    const matricula = await this.repositorio.buscarPorId(
      input.id
    );

    if (!matricula) {
      return null;
    }

    matricula.cancelar();

    await this.repositorio.cancelarComMensalidades(
      matricula
    );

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