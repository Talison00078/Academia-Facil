import type { Frequencia } from '../entidades/Frequencia';
export interface FrequenciaRepositorio {
  salvar(frequencia: Frequencia): Promise<void>;
  buscarPorId(id: string): Promise<Frequencia | null>;
  listarPorAluno(idAluno: string): Promise<Frequencia[]>;
  listar(): Promise<Frequencia[]>;
}
