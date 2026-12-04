import { Plano } from '../../../dominio/entidades/Plano';
import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';
import type { CreatePlanoInputDTO } from '../../dto/plano/CreatePlanoInputDTO';
import type { CreatePlanoOutputDTO } from '../../dto/plano/CreatePlanoOutputDTO';
import type { UseCase } from '../UseCase';

export class CreatePlano
  implements UseCase<CreatePlanoInputDTO, CreatePlanoOutputDTO> {
  constructor(private readonly planoRepositorio: PlanoRepositorio) {}

  async execute(input: CreatePlanoInputDTO): Promise<CreatePlanoOutputDTO> {
    // A entidade aplica as regras e gera o UUID; o caso de uso coordena a gravação.
    const plano = Plano.create(input);
    await this.planoRepositorio.salvar(plano);
    return { id: plano.id };
  }
}
