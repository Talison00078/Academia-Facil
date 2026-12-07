import type { FichaTreino } from '../entidades/FichaTreino';
export interface FichaTreinoRepositorio {
  salvar(ficha: FichaTreino): Promise<void>;
  buscarPorId(id: string): Promise<FichaTreino | null>;
  listarPorAluno(idAluno: string): Promise<FichaTreino[]>;
  listar(): Promise<FichaTreino[]>;
  atualizar(ficha: FichaTreino): Promise<void>;
}
