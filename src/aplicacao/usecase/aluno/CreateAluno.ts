import { Aluno } from '../../../dominio/entidades/Aluno';

import type { AlunoRepositorio } from
  '../../../dominio/repositorios/AlunoRepositorio';

import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import { ErroValidacao } from
  '../../../dominio/shared/validacoes';

import type {
  CreateAlunoInputDTO,
  CreateAlunoOutputDTO
} from '../../dto/aluno/CreateAlunoDTO';

import type { UseCase } from '../UseCase';

export class CreateAluno implements
  UseCase<CreateAlunoInputDTO, CreateAlunoOutputDTO> {

  constructor(
    private readonly alunoRepositorio: AlunoRepositorio,
    private readonly usuarioRepositorio: UsuarioRepositorio
  ) {}

  async execute(
    input: CreateAlunoInputDTO
  ): Promise<CreateAlunoOutputDTO> {

    const dataNascimento = new Date(
  `${input.dataNascimento}T00:00:00Z`
);

if (
  Number.isNaN(dataNascimento.getTime()) ||
  dataNascimento.toISOString().slice(0, 10) !== input.dataNascimento
) {
  throw new ErroValidacao('Data de nascimento inválida');
}

const aluno = Aluno.create({
  usuarioId: input.idUsuario,
  cpf: input.cpf,
  dataNascimento
});

    const usuario =
      await this.usuarioRepositorio.buscarPorId(
        aluno.usuarioId
      );

    if (!usuario) {
      throw new ErroValidacao('Usuário não encontrado.');
    }

    if (usuario.perfil !== 'ALUNO') {
      throw new ErroValidacao(
        'O usuário precisa possuir o perfil ALUNO.'
      );
    }

    const alunoExistente =
      await this.alunoRepositorio.buscarPorUsuario(
        aluno.usuarioId
      );

    if (alunoExistente) {
      throw new ErroValidacao(
        'Usuário já possui cadastro de aluno.'
      );
    }

    const cpfExistente =
      await this.alunoRepositorio.buscarPorCpf(aluno.cpf);

    if (cpfExistente) {
      throw new ErroValidacao('CPF já cadastrado.');
    }

    await this.alunoRepositorio.salvar(aluno);

    return { id: aluno.id };
  }
}