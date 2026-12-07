import { copiarData, exigirData } from '../shared/validacoes';
export interface FichaTreinoProps { alunoId: string; profissionalId: string; dataCriacao: Date; ativa: boolean; }
export interface FichaTreinoPersistencia extends FichaTreinoProps { id: string; }
export class FichaTreino {

  private props: FichaTreinoProps;

  private constructor(public readonly id: string, props: FichaTreinoProps) {
    exigirData(props.dataCriacao, 'Data de criação'); 
    this.props = { ...props, dataCriacao: copiarData(props.dataCriacao) };
  }
  static create(props: Omit<FichaTreinoProps, 'ativa'> & { ativa?: boolean }): FichaTreino { return new FichaTreino(globalThis.crypto.randomUUID(), { ...props, ativa: props.ativa ?? true }); }
  static fromPersistence({ id, ...props }: FichaTreinoPersistencia): FichaTreino { return new FichaTreino(id, props); }
  toPersistence(): FichaTreinoPersistencia { return { id: this.id, alunoId: this.alunoId, profissionalId: this.profissionalId, dataCriacao: this.dataCriacao, ativa: this.ativa }; }

  get alunoId() { return this.props.alunoId; }
  get profissionalId() { return this.props.profissionalId; }
  get dataCriacao() { return copiarData(this.props.dataCriacao); }
  get ativa() { return this.props.ativa; }
  
  ativar() { this.props.ativa = true; }
  desativar() { this.props.ativa = false; }
}
