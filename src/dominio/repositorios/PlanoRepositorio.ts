import type { Plano } from '../entidades/Plano';

// O domínio define as operações de que precisa sem conhecer SQL ou MySQL.
export interface PlanoRepositorio {
  salvar(plano: Plano): Promise<void>;
  buscarPorId(id: string): Promise<Plano | null>;
  listar(): Promise<Plano[]>;
  atualizar(plano: Plano): Promise<void>;
}