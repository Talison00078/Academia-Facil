export interface UsuarioAvisoProps { usuarioId: number; avisoId: number; }
export class UsuarioAviso {

  constructor(public readonly id: number, private readonly props: UsuarioAvisoProps) {}
  
  get usuarioId() { return this.props.usuarioId; }
  get avisoId() { return this.props.avisoId; }
}
