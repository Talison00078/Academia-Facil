import type {
  FormaPagamento
} from '../../../dominio/entidades/Pagamento';

export interface CreatePagamentoInputDTO {
  idMensalidade: string;
  valor: number;
  formaPagamento: FormaPagamento;
  comprovanteUrl?: string;
}