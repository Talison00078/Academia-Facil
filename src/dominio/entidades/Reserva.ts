import { copiarData, exigirData } from '../shared/validacoes';
export type StatusReserva = 'CONFIRMADA' | 'CANCELADA';
export interface ReservaProps { agendamentoId: string; alunoId: string; dataReserva: Date; status: StatusReserva; }
export interface ReservaPersistencia extends ReservaProps { id: string; }
export class Reserva {
  private props: ReservaProps;

  private constructor(public readonly id: string, props: ReservaProps) {
    exigirData(props.dataReserva, 'Data da reserva'); 
    this.props = { ...props, dataReserva: copiarData(props.dataReserva) };
  }
  static create(props: Omit<ReservaProps, 'status'> & Partial<Pick<ReservaProps, 'status'>>): Reserva { return new Reserva(globalThis.crypto.randomUUID(), { ...props, status: props.status ?? 'CONFIRMADA' }); }
  static fromPersistence({ id, ...props }: ReservaPersistencia): Reserva { return new Reserva(id, props); }
  toPersistence(): ReservaPersistencia { return { id: this.id, agendamentoId: this.agendamentoId, alunoId: this.alunoId, dataReserva: this.dataReserva, status: this.status }; }

  get agendamentoId() { return this.props.agendamentoId; }
  get alunoId() { return this.props.alunoId; }
  get dataReserva() { return copiarData(this.props.dataReserva); }
  get status() { return this.props.status; }
  cancelar() { if (this.props.status === 'CANCELADA') throw new Error('Reserva já cancelada'); this.props.status = 'CANCELADA'; }
}
