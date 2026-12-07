import { copiarData, exigirData, exigirHorario } from '../shared/validacoes';
export interface FrequenciaProps { reservaId: string; alunoId: string; data: Date; hora: string; }
export interface FrequenciaPersistencia extends FrequenciaProps { id: string; }
export class Frequencia {

  private props: FrequenciaProps;

  private constructor(public readonly id: string, props: FrequenciaProps) {
    exigirData(props.data, 'Data da frequência'); 
    exigirHorario(props.hora);
    
    this.props = { ...props, data: copiarData(props.data) };
  }
  static create(props: FrequenciaProps): Frequencia { return new Frequencia(globalThis.crypto.randomUUID(), props); }
  static fromPersistence({ id, ...props }: FrequenciaPersistencia): Frequencia { return new Frequencia(id, props); }
  toPersistence(): FrequenciaPersistencia { return { id: this.id, reservaId: this.reservaId, alunoId: this.alunoId, data: this.data, hora: this.hora }; }

  get reservaId() { return this.props.reservaId; }
  get alunoId() { return this.props.alunoId; }
  get data() { return copiarData(this.props.data); }
  get hora() { return this.props.hora; }
}
