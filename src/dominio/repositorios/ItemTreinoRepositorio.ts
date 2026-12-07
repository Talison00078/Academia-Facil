import type { ItemTreino } from '../entidades/ItemTreino';
export interface ItemTreinoRepositorio {
  salvar(item: ItemTreino): Promise<void>;
  buscarPorId(id: string): Promise<ItemTreino | null>;
  listarPorFicha(idFicha: string): Promise<ItemTreino[]>;
  atualizar(item: ItemTreino): Promise<void>;
  remover(id: string): Promise<void>;
}
