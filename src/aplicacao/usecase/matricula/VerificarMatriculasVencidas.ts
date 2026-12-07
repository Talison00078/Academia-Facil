import type { MatriculaRepositorio } from '../../../dominio/repositorios/MatriculaRepositorio';
import type { UseCase } from '../UseCase';

export class VerificarMatriculasVencidas
  implements UseCase<Date, number> {

  constructor(
    private readonly repositorio: MatriculaRepositorio
  ) {}

  async execute(dataReferencia: Date): Promise<number> {
    return this.repositorio.marcarVencidas(dataReferencia);
  }
}