export interface UsuarioAvisoProps { usuarioId: string; avisoId: string; }
export class UsuarioAviso {

  constructor(public readonly id: string, private readonly props: UsuarioAvisoProps) {}
  
  get usuarioId() { return this.props.usuarioId; }
  get avisoId() { return this.props.avisoId; }
}
