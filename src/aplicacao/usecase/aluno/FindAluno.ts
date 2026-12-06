import type { AlunoRepositorio } from
  '../../../dominio/repositorios/AlunoRepositorio';

import type {
  FindAlunoInputDTO,
  FindAlunoOutputDTO
} from '../../dto/aluno/FindAlunoDTO';

import type { UseCase } from '../UseCase';

export class FindAluno implements
  UseCase<FindAlunoInputDTO, FindAlunoOutputDTO | null> {

  constructor(
    private readonly alunoRepositorio: AlunoRepositorio
  ) {}

  async execute(
    input: FindAlunoInputDTO
  ): Promise<FindAlunoOutputDTO | null> {

    const aluno =
      await this.alunoRepositorio.buscarPorId(input.id);

    if (!aluno) return null;

    return {
        id: aluno.id,
        idUsuario: aluno.usuarioId,
        cpf: aluno.cpf,
        dataNascimento: aluno.dataNascimento.toISOString().slice(0, 10)
    };
  }
}