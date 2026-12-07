export interface UsuarioAvisoProps { usuarioId: string; avisoId: string; }
export interface UsuarioAvisoPersistencia extends UsuarioAvisoProps { id: string; }
export class UsuarioAviso {

  private constructor(public readonly id: string, private readonly props: UsuarioAvisoProps) {}
  static create(props: UsuarioAvisoProps): UsuarioAviso { return new UsuarioAviso(globalThis.crypto.randomUUID(), props); }
  static fromPersistence({ id, ...props }: UsuarioAvisoPersistencia): UsuarioAviso { return new UsuarioAviso(id, props); }
  toPersistence(): UsuarioAvisoPersistencia { return { id: this.id, usuarioId: this.usuarioId, avisoId: this.avisoId }; }
  
  get usuarioId() { return this.props.usuarioId; }
  get avisoId() { return this.props.avisoId; }
}
