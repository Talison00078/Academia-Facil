import { exigirTexto } from '../shared/validacoes';
export interface ProfissionalProps { usuarioId: string; cpf: string; cargo: string; tipoProfissional: string; cref: string; }
export class Profissional {

  private props: ProfissionalProps;
  
  constructor(public readonly id: string, props: ProfissionalProps) {
    this.props = { ...props, cpf: exigirTexto(props.cpf, 'CPF'), 
      cargo: exigirTexto(props.cargo, 'Cargo'),
      tipoProfissional: exigirTexto(props.tipoProfissional, 'Tipo profissional'), 
      cref: props.cref.trim() };
  }

  get usuarioId() { return this.props.usuarioId; }
  get cpf() { return this.props.cpf; }
  get cargo() { return this.props.cargo; }
  get tipoProfissional() { return this.props.tipoProfissional; }
  get cref() { return this.props.cref; }
  alterarCargo(cargo: string) { this.props.cargo = exigirTexto(cargo, 'Cargo'); }
}
