import { exigirHorario, exigirInteiro, exigirNaoNegativo, exigirPositivo, exigirTexto } from '../shared/validacoes';
export type StatusAgendamento = 'ATIVO' | 'CANCELADO';
export interface AgendamentoProps { profissionalId: string; hora: string; diasSemana: number[]; tipo: string; status: StatusAgendamento; vagasDisponiveis: number; capacidade: number; }
export class Agendamento {

  private props: AgendamentoProps;

  constructor(public readonly id: string, props: AgendamentoProps) {

    exigirHorario(props.hora); exigirInteiro(props.capacidade, 'Capacidade'); 
    exigirPositivo(props.capacidade, 'Capacidade');
    exigirInteiro(props.vagasDisponiveis, 'Vagas'); 
    exigirNaoNegativo(props.vagasDisponiveis, 'Vagas');

    if (props.vagasDisponiveis > props.capacidade) throw new Error('Vagas excedem capacidade');
    if (!props.diasSemana.length || props.diasSemana.some(d => !Number.isInteger(d) || d < 0 || d > 6)) 
    throw new Error('Dias da semana inválidos (0 a 6)');

    this.props = { ...props, diasSemana: [...new Set(props.diasSemana)], tipo: exigirTexto(props.tipo, 'Tipo') };
  }

  get profissionalId() { return this.props.profissionalId; }
  get hora() { return this.props.hora; }
  get diasSemana() { return [...this.props.diasSemana]; }
  get tipo() { return this.props.tipo; }
  get status() { return this.props.status; }
  get vagasDisponiveis() { return this.props.vagasDisponiveis; }
  get capacidade() { return this.props.capacidade; }
  
  reservarVaga() { if (this.props.status !== 'ATIVO' || this.props.vagasDisponiveis === 0) throw new Error('Sem vagas disponíveis'); this.props.vagasDisponiveis--; }
  liberarVaga() { if (this.props.vagasDisponiveis >= this.props.capacidade) throw new Error('Todas as vagas já estão livres'); this.props.vagasDisponiveis++; }
  cancelar() { this.props.status = 'CANCELADO'; }
}
