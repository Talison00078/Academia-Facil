import { copiarData, exigirData, exigirTexto } from '../shared/validacoes';
export interface AlunoProps { usuarioId: string; cpf: string; dataNascimento: Date; }
export class Aluno {

  private props: AlunoProps;

  constructor(public readonly id: string, props: AlunoProps) {

    exigirData(props.dataNascimento, 'Data de nascimento');
    this.props = { ...props, cpf: exigirTexto(props.cpf, 'CPF'), 
    dataNascimento: copiarData(props.dataNascimento) };
  }
  
  get usuarioId() { return this.props.usuarioId; }
  get cpf() { return this.props.cpf; }
  get dataNascimento() { return copiarData(this.props.dataNascimento); }
}
