import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';
import type {
  ListPlanoInputDTO,
  ListPlanoOutputDTO,
} from '../../dto/plano/ListPlanoDTO';
import type { UseCase } from '../UseCase';

export class ListPlano
  implements UseCase<ListPlanoInputDTO, ListPlanoOutputDTO> {
  constructor(private readonly planoRepositorio: PlanoRepositorio) {}

  async execute(_input: ListPlanoInputDTO): Promise<ListPlanoOutputDTO> {
    const planos = await this.planoRepositorio.listar();

    // A resposta expõe apenas os campos públicos, não o objeto interno da entidade.
    return {
      planos: planos.map(plano => ({
        id: plano.id,
        nome: plano.nome,
        valor: plano.valor,
        duracaoMeses: plano.duracaoMeses,
        ativo: plano.ativo,
      })),
    };
  }
}
