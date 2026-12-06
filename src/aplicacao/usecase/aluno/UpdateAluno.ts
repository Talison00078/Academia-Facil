import type { AlunoRepositorio } from
  '../../../dominio/repositorios/AlunoRepositorio';

import { ErroValidacao } from
  '../../../dominio/shared/validacoes';

import type {
  UpdateAlunoInputDTO,
  UpdateAlunoOutputDTO
} from '../../dto/aluno/UpdateAlunoDTO';

import type { UseCase } from '../UseCase';

export class UpdateAluno implements
  UseCase<UpdateAlunoInputDTO, UpdateAlunoOutputDTO | null> {

  constructor(
    private readonly alunoRepositorio: AlunoRepositorio
  ) {}

  async execute(
    input: UpdateAlunoInputDTO
  ): Promise<UpdateAlunoOutputDTO | null> {

    const aluno =
      await this.alunoRepositorio.buscarPorId(input.id);

    if (!aluno) return null;

    aluno.alterarCpf(input.cpf);
   const dataNascimento = new Date(
  `${input.dataNascimento}T00:00:00Z`
);

if (
  Number.isNaN(dataNascimento.getTime()) ||
  dataNascimento.toISOString().slice(0, 10) !== input.dataNascimento
) {
  throw new ErroValidacao('Data de nascimento inválida');
}

aluno.alterarDataNascimento(dataNascimento);

    const cpfExistente =
      await this.alunoRepositorio.buscarPorCpf(aluno.cpf);

    if (cpfExistente && cpfExistente.id !== aluno.id) {
      throw new ErroValidacao('CPF já cadastrado.');
    }

    await this.alunoRepositorio.atualizar(aluno);

   return {
    id: aluno.id,
    idUsuario: aluno.usuarioId,
    cpf: aluno.cpf,
    dataNascimento: aluno.dataNascimento.toISOString().slice(0, 10)
    };
  }
}