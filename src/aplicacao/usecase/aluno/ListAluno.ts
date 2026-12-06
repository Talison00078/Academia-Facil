import type { AlunoRepositorio } from
  '../../../dominio/repositorios/AlunoRepositorio';

import type { ListAlunoOutputDTO } from
  '../../dto/aluno/ListAlunoDTO';

import type { UseCase } from '../UseCase';

export class ListAluno implements
  UseCase<void, ListAlunoOutputDTO> {

  constructor(
    private readonly alunoRepositorio: AlunoRepositorio
  ) {}

  async execute(): Promise<ListAlunoOutputDTO> {
    const alunos = await this.alunoRepositorio.listar();

    return alunos.map(aluno => ({
        id: aluno.id,
        idUsuario: aluno.usuarioId,
        cpf: aluno.cpf,
        dataNascimento: aluno.dataNascimento.toISOString().slice(0, 10)
    }));
  }
}