import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import type {
  ListMatriculaOutputDTO
} from '../../dto/matricula/ListMatriculaDTO';

import type { UseCase } from '../UseCase';

export class ListMatricula implements UseCase<
  void,
  ListMatriculaOutputDTO
> {

  constructor(
    private readonly repositorio: MatriculaRepositorio
  ) {}

  async execute(): Promise<ListMatriculaOutputDTO> {

    const matriculas = await this.repositorio.listar();

    return matriculas.map(matricula => ({
      id: matricula.id,
      idAluno: matricula.alunoId,
      idPlano: matricula.planoId,
      dataMatricula: matricula.dataMatricula.toISOString().slice(0, 10),
      dataVencimento: matricula.dataVencimento.toISOString().slice(0, 10),
      valorContratado: matricula.valorContratado,
      status: matricula.status
    }));
  }
}