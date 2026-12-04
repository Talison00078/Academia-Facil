import { copiarData, exigirData, exigirHorario } from '../shared/validacoes';
export interface FrequenciaProps { reservaId: string; alunoId: string; data: Date; hora: string; }
export class Frequencia {

  private props: FrequenciaProps;

  constructor(public readonly id: string, props: FrequenciaProps) {
    exigirData(props.data, 'Data da frequência'); 
    exigirHorario(props.hora);
    
    this.props = { ...props, data: copiarData(props.data) };
  }

  get reservaId() { return this.props.reservaId; }
  get alunoId() { return this.props.alunoId; }
  get data() { return copiarData(this.props.data); }
  get hora() { return this.props.hora; }
}
