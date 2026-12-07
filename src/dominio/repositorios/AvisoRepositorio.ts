import type { Aviso } from '../entidades/Aviso';
export interface AvisoRepositorio {
  salvar(aviso: Aviso): Promise<void>;
  buscarPorId(id: string): Promise<Aviso | null>;
  listar(): Promise<Aviso[]>;
  atualizar(aviso: Aviso): Promise<void>;
}
