import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';

import type {
  UpdatePlanoInputDTO,
  UpdatePlanoOutputDTO,
} from '../../dto/plano/UpdatePlanoDTO';

import type { UseCase } from '../UseCase';

export class UpdatePlano
  implements UseCase<UpdatePlanoInputDTO, UpdatePlanoOutputDTO | null> {

  constructor(
    private readonly planoRepositorio: PlanoRepositorio
  ) {}

  async execute(
    input: UpdatePlanoInputDTO
  ): Promise<UpdatePlanoOutputDTO | null> {

    const plano = await this.planoRepositorio.buscarPorId(input.id);

    if (!plano) {
      return null;
    }

    plano.alterarNome(input.nome);
    plano.alterarValor(input.valor);
    plano.alterarDuracaoMeses(input.duracaoMeses);

    if (input.ativo) {
      plano.ativar();
    } else {
      plano.desativar();
    }

    await this.planoRepositorio.atualizar(plano);

    return {
      id: plano.id,
      nome: plano.nome,
      valor: plano.valor,
      duracaoMeses: plano.duracaoMeses,
      ativo: plano.ativo,
    };
  }
}