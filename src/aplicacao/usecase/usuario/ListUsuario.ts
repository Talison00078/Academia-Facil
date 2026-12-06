import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import type { ListUsuarioOutputDTO } from
  '../../dto/usuario/ListUsuarioDTO';

import type { UseCase } from '../UseCase';

export class ListUsuario implements
  UseCase<void, ListUsuarioOutputDTO> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio
  ) {}

  async execute(): Promise<ListUsuarioOutputDTO> {

    const usuarios =
      await this.usuarioRepositorio.listar();

    return usuarios.map(usuario => ({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      telefone: usuario.telefone,
      perfil: usuario.perfil
    }));
  }
}