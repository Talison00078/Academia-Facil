import { copiarData, exigirData } from '../shared/validacoes';
export type StatusMatricula = 'ATIVA' | 'VENCIDA' | 'CANCELADA';
export interface MatriculaProps { alunoId: string; planoId: string; dataMatricula: Date; dataVencimento: Date; status: StatusMatricula; }
export class Matricula {

  private props: MatriculaProps;
  constructor(public readonly id: string, props: MatriculaProps) {
    exigirData(props.dataMatricula, 'Data de matrícula'); 
    exigirData(props.dataVencimento, 'Vencimento');

    if (props.dataVencimento < props.dataMatricula)
    throw new Error('Vencimento anterior à matrícula');
  
    this.props = { ...props, dataMatricula: copiarData(props.dataMatricula), 
      dataVencimento: copiarData(props.dataVencimento) };
  }

  get alunoId() { return this.props.alunoId; }
  get planoId() { return this.props.planoId; }
  get dataMatricula() { return copiarData(this.props.dataMatricula); }
  get dataVencimento() { return copiarData(this.props.dataVencimento); }
  get status() { return this.props.status; }

  cancelar() { if (this.props.status === 'CANCELADA') 
  throw new Error('Matrícula já cancelada'); this.props.status = 'CANCELADA'; }

  marcarVencida() { if (this.props.status === 'CANCELADA') 
  throw new Error('Matrícula cancelada'); this.props.status = 'VENCIDA'; }
}
