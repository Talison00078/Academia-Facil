import type {
  FormaPagamento
} from '../../../dominio/entidades/Pagamento';

export interface FindPagamentoOutputDTO {
  id: string;
  idMensalidade: string;
  valor: number;
  dataPagamento: string;
  formaPagamento: FormaPagamento;
  comprovanteUrl: string | null;
}