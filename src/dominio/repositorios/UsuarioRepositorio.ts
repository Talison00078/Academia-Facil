import type { Usuario } from '../entidades/Usuario';

export interface UsuarioRepositorio {
  salvar(usuario: Usuario): Promise<void>;

  buscarPorId(id: string): Promise<Usuario | null>;

  buscarPorEmail(email: string): Promise<Usuario | null>;

  listar(): Promise<Usuario[]>;

  atualizar(usuario: Usuario): Promise<void>;
}