import type { Matricula } from '../entidades/Matricula';

export interface MatriculaRepositorio {
  salvar(matricula: Matricula): Promise<void>;

  salvarSubstituindoVencida(
    matricula: Matricula,
    vencida: Matricula | null
  ): Promise<void>;

  buscarPorId(id: string): Promise<Matricula | null>;

  buscarAtivaPorAluno(alunoId: string): Promise<Matricula | null>;

  listarPorAluno(alunoId: string): Promise<Matricula[]>;

  listar(): Promise<Matricula[]>;

  atualizar(matricula: Matricula): Promise<void>;

  marcarVencidas(dataReferencia: Date): Promise<number>;
}