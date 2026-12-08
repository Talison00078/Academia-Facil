import type { UseCase } from '../UseCase';

import type {
  ListPagamentoOutputDTO
} from '../../dto/pagamento/ListPagamentoOutputDTO';

import type {
  PagamentoRepositorio
} from '../../../dominio/repositorios/PagamentoRepositorio';

export class ListPagamento implements UseCase<
  void,
  ListPagamentoOutputDTO
> {

  constructor(
    private readonly pagamentoRepositorio: PagamentoRepositorio
  ) {}

  async execute(): Promise<ListPagamentoOutputDTO> {

    const pagamentos =
      await this.pagamentoRepositorio.listar();

    return pagamentos.map(pagamento => ({
      id: pagamento.id,
      idMensalidade: pagamento.mensalidadeId,
      valor: pagamento.valor,
      dataPagamento: pagamento.dataPagamento
        .toISOString().slice(0, 10),
      formaPagamento: pagamento.formaPagamento,
      comprovanteUrl: pagamento.comprovanteUrl
    }));
  }
}