import { copiarData, exigirData } from '../shared/validacoes';
export type StatusReserva = 'CONFIRMADA' | 'CANCELADA';
export interface ReservaProps { agendamentoId: string; alunoId: string; dataReserva: Date; status: StatusReserva; }
export class Reserva {
  private props: ReservaProps;

  constructor(public readonly id: string, props: ReservaProps) {
    exigirData(props.dataReserva, 'Data da reserva'); 
    this.props = { ...props, dataReserva: copiarData(props.dataReserva) };
  }

  get agendamentoId() { return this.props.agendamentoId; }
  get alunoId() { return this.props.alunoId; }
  get dataReserva() { return copiarData(this.props.dataReserva); }
  get status() { return this.props.status; }
  cancelar() { if (this.props.status === 'CANCELADA') throw new Error('Reserva já cancelada'); this.props.status = 'CANCELADA'; }
}
