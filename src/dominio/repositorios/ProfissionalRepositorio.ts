import type { Profissional } from '../entidades/Profissional';
export interface ProfissionalRepositorio {
  salvar(profissional: Profissional): Promise<void>;
  buscarPorId(id: string): Promise<Profissional | null>;
  buscarPorUsuario(idUsuario: string): Promise<Profissional | null>;
  buscarPorCpf(cpf: string): Promise<Profissional | null>;
  listar(): Promise<Profissional[]>;
  atualizar(profissional: Profissional): Promise<void>;
}
