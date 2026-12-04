import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';

import type {
  FindPlanoInputDTO,
  FindPlanoOutputDTO,
} from '../../dto/plano/FindPlanoDTO.ts';

import type { UseCase } from '../UseCase';

export class FindPlano
  implements UseCase<FindPlanoInputDTO, FindPlanoOutputDTO | null> {

  constructor(
    private readonly planoRepositorio: PlanoRepositorio
  ) {}

  async execute(
    input: FindPlanoInputDTO
  ): Promise<FindPlanoOutputDTO | null> {

    const plano = await this.planoRepositorio.buscarPorId(input.id);

    if (!plano) {
      return null;
    }

    return {
      id: plano.id,
      nome: plano.nome,
      valor: plano.valor,
      duracaoMeses: plano.duracaoMeses,
      ativo: plano.ativo,
    };
  }
}