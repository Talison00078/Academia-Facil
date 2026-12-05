import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import type {
  FindUsuarioInputDTO,
  FindUsuarioOutputDTO
} from '../../dto/usuario/FindUsuarioDTO';

import type { UseCase } from '../UseCase';

export class FindUsuario implements
  UseCase<FindUsuarioInputDTO, FindUsuarioOutputDTO | null> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio
  ) {}

  async execute(
    input: FindUsuarioInputDTO
  ): Promise<FindUsuarioOutputDTO | null> {

    const usuario =
      await this.usuarioRepositorio.buscarPorId(input.id);

    if (!usuario) {
      return null;
    }

    return {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      perfil: usuario.perfil
    };
  }
}