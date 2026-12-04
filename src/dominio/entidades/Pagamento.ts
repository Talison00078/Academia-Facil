import { copiarData, exigirData, exigirNaoNegativo, exigirTexto } from '../shared/validacoes';
export interface PagamentoProps { mensalidadeId: string; valor: number; dataPagamento: Date; formaPagamento: string; comprovanteUrl: string; }
export class Pagamento {

  private props: PagamentoProps;

  constructor(public readonly id: string, props: PagamentoProps) {
    exigirNaoNegativo(props.valor, 'Valor'); exigirData(props.dataPagamento, 'Data do pagamento');
    this.props = { ...props, dataPagamento: copiarData(props.dataPagamento),
      formaPagamento: exigirTexto(props.formaPagamento, 'Forma de pagamento'),
      comprovanteUrl: props.comprovanteUrl.trim() };
  }
  
  get mensalidadeId() { return this.props.mensalidadeId; }
  get valor() { return this.props.valor; }
  get dataPagamento() { return copiarData(this.props.dataPagamento); }
  get formaPagamento() { return this.props.formaPagamento; }
  get comprovanteUrl() { return this.props.comprovanteUrl; }
}
