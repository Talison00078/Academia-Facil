import type { Aluno } from '../entidades/Aluno';

export interface AlunoRepositorio {
  salvar(aluno: Aluno): Promise<void>;

  buscarPorId(id: string): Promise<Aluno | null>;

  buscarPorUsuario(
    idUsuario: string
  ): Promise<Aluno | null>;

  buscarPorCpf(cpf: string): Promise<Aluno | null>;

  listar(): Promise<Aluno[]>;

  atualizar(aluno: Aluno): Promise<void>;
}