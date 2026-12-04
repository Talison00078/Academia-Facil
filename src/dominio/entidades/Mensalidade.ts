import { copiarData, exigirData, exigirNaoNegativo } from '../shared/validacoes';
export type StatusMensalidade = 'PENDENTE' | 'PAGA' | 'ATRASADA' | 'CANCELADA';
export interface MensalidadeProps { matriculaId: string; competencia: Date; valor: number; dataVencimento: Date; status: StatusMensalidade; }
export class Mensalidade {

  private props: MensalidadeProps;

  constructor(public readonly id: string, props: MensalidadeProps) {
    exigirData(props.competencia, 'Competência'); exigirData(props.dataVencimento, 'Vencimento'); 
    exigirNaoNegativo(props.valor, 'Valor');

    this.props = { ...props, competencia: copiarData(props.competencia),
       dataVencimento: copiarData(props.dataVencimento) };
  }

  get matriculaId() { return this.props.matriculaId; }
  get competencia() { return copiarData(this.props.competencia); }
  get valor() { return this.props.valor; }
  get dataVencimento() { return copiarData(this.props.dataVencimento); }
  get status() { return this.props.status; }
  marcarPaga() { if (this.props.status === 'CANCELADA')
  throw new Error('Mensalidade cancelada'); this.props.status = 'PAGA'; }

  marcarAtrasada() { if (this.props.status !== 'PENDENTE') 
  throw new Error('Apenas mensalidade pendente pode atrasar'); 
  this.props.status = 'ATRASADA'; }
}
