import { exigirTexto } from '../shared/validacoes';
export interface ProfissionalProps { usuarioId: string; cpf: string; cargo: string; tipoProfissional: string; cref: string; }
export interface ProfissionalPersistencia extends ProfissionalProps { id: string; }
export class Profissional {

  private props: ProfissionalProps;
  
  private constructor(public readonly id: string, props: ProfissionalProps) {
    this.props = { ...props, cpf: exigirTexto(props.cpf, 'CPF'), 
      cargo: exigirTexto(props.cargo, 'Cargo'),
      tipoProfissional: exigirTexto(props.tipoProfissional, 'Tipo profissional'), 
      cref: props.cref.trim() };
  }
  static create(props: ProfissionalProps): Profissional { return new Profissional(globalThis.crypto.randomUUID(), props); }
  static fromPersistence({ id, ...props }: ProfissionalPersistencia): Profissional { return new Profissional(id, props); }
  toPersistence(): ProfissionalPersistencia { return { id: this.id, usuarioId: this.usuarioId, cpf: this.cpf, cargo: this.cargo, tipoProfissional: this.tipoProfissional, cref: this.cref }; }

  get usuarioId() { return this.props.usuarioId; }
  get cpf() { return this.props.cpf; }
  get cargo() { return this.props.cargo; }
  get tipoProfissional() { return this.props.tipoProfissional; }
  get cref() { return this.props.cref; }
  alterarCargo(cargo: string) { this.props.cargo = exigirTexto(cargo, 'Cargo'); }
  alterarTipoProfissional(tipo: string) { this.props.tipoProfissional = exigirTexto(tipo, 'Tipo profissional'); }
  alterarCref(cref: string) { this.props.cref = exigirTexto(cref, 'CREF'); }
}
