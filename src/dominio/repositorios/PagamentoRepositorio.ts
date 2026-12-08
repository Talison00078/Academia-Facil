import type {
  Pagamento
} from '../entidades/Pagamento';

export interface PagamentoRepositorio {

  registrarComQuitacao(
    pagamento: Pagamento
  ): Promise<void>;

  buscarPorId(
    id: string
  ): Promise<Pagamento | null>;

  buscarPorMensalidade(
    mensalidadeId: string
  ): Promise<Pagamento | null>;

  listar(): Promise<Pagamento[]>;

}