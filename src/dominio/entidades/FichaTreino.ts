import { copiarData, exigirData } from '../shared/validacoes';
export interface FichaTreinoProps { alunoId: number; profissionalId: number; dataCriacao: Date; ativa: boolean; }
export class FichaTreino {

  private props: FichaTreinoProps;

  constructor(public readonly id: number, props: FichaTreinoProps) {
    exigirData(props.dataCriacao, 'Data de criação'); 
    this.props = { ...props, dataCriacao: copiarData(props.dataCriacao) };
  }

  get alunoId() { return this.props.alunoId; }
  get profissionalId() { return this.props.profissionalId; }
  get dataCriacao() { return copiarData(this.props.dataCriacao); }
  get ativa() { return this.props.ativa; }
  
  ativar() { this.props.ativa = true; }
  desativar() { this.props.ativa = false; }
}
