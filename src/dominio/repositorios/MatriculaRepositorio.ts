import type { Matricula } from '../entidades/Matricula';
import type { Mensalidade } from '../entidades/Mensalidade';

export interface MatriculaRepositorio {

  salvar(matricula: Matricula): Promise<void>;

  salvarSubstituindoVencida(
    matricula: Matricula,
    vencida: Matricula | null,
    mensalidade: Mensalidade
  ): Promise<void>;

  buscarPorId(id: string): Promise<Matricula | null>;

  buscarAtivaPorAluno(alunoId: string): Promise<Matricula | null>;

  listarPorAluno(alunoId: string): Promise<Matricula[]>;

  listar(): Promise<Matricula[]>;

  atualizar(matricula: Matricula): Promise<void>;

  marcarVencidas(dataReferencia: Date): Promise<number>;

  cancelarComMensalidades(
    matricula: Matricula
  ): Promise<void>;
}