import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import type {
  UpdateUsuarioInputDTO,
  UpdateUsuarioOutputDTO
} from '../../dto/usuario/UpdateUsuarioDTO';

import { ErroValidacao } from
  '../../../dominio/shared/validacoes';

import type { UseCase } from '../UseCase';

export class UpdateUsuario implements
  UseCase<UpdateUsuarioInputDTO, UpdateUsuarioOutputDTO | null> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio
  ) {}

  async execute(
    input: UpdateUsuarioInputDTO
  ): Promise<UpdateUsuarioOutputDTO | null> {

    const usuario =
      await this.usuarioRepositorio.buscarPorId(input.id);

    if (!usuario) {
      return null;
    }

    const email = input.email.trim().toLowerCase();

    const existente =
      await this.usuarioRepositorio.buscarPorEmail(email);

    if (existente && existente.id !== usuario.id) {
      throw new ErroValidacao('E-mail já cadastrado.');
    }

    usuario.alterarNome(input.nome);
    usuario.alterarEmail(email);
    usuario.alterarTelefone(input.telefone);

    await this.usuarioRepositorio.atualizar(usuario);

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      perfil: usuario.perfil
    };
  }
}