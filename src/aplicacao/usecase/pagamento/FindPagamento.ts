import type { UseCase } from '../UseCase';

import type {
  FindPagamentoInputDTO
} from '../../dto/pagamento/FindPagamentoInputDTO';

import type {
  FindPagamentoOutputDTO
} from '../../dto/pagamento/FindPagamentoOutputDTO';

import type {
  PagamentoRepositorio
} from '../../../dominio/repositorios/PagamentoRepositorio';

export class FindPagamento implements UseCase<
  FindPagamentoInputDTO,
  FindPagamentoOutputDTO | null
> {

  constructor(
    private readonly pagamentoRepositorio: PagamentoRepositorio
  ) {}

  async execute(
    input: FindPagamentoInputDTO
  ): Promise<FindPagamentoOutputDTO | null> {

    const pagamento =
      await this.pagamentoRepositorio.buscarPorId(input.id);

    if (!pagamento) {
      return null;
    }

    return {
      id: pagamento.id,
      idMensalidade: pagamento.mensalidadeId,
      valor: pagamento.valor,
      dataPagamento: pagamento.dataPagamento
        .toISOString().slice(0, 10),
      formaPagamento: pagamento.formaPagamento,
      comprovanteUrl: pagamento.comprovanteUrl
    };
  }
}