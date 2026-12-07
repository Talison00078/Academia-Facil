import type { UsuarioAviso } from '../entidades/UsuarioAviso';
export interface UsuarioAvisoRepositorio {
  salvar(relacao: UsuarioAviso): Promise<void>;
  buscarPorId(id: string): Promise<UsuarioAviso | null>;
  listarPorUsuario(idUsuario: string): Promise<UsuarioAviso[]>;
  remover(id: string): Promise<void>;
}
