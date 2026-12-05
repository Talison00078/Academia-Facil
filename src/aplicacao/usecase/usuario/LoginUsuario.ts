import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import type { SenhaHasher } from
  '../../portas/SenhaHasher';

import type { TokenGerador } from
  '../../portas/TokenGerador';

import type {
  LoginUsuarioInputDTO,
  LoginUsuarioOutputDTO
} from '../../dto/usuario/LoginUsuarioDTO';

import type { UseCase } from '../UseCase';

export class LoginUsuario implements
  UseCase<LoginUsuarioInputDTO, LoginUsuarioOutputDTO | null> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio,
    private readonly senhaHasher: SenhaHasher,
    private readonly tokenGerador: TokenGerador
  ) {}

  async execute(
    input: LoginUsuarioInputDTO
  ): Promise<LoginUsuarioOutputDTO | null> {

    const email = input.email.trim().toLowerCase();

    const usuario =
      await this.usuarioRepositorio.buscarPorEmail(email);

    if (!usuario) {
      return null;
    }

    const senhaCorreta =
      await this.senhaHasher.comparar(
        input.senha,
        usuario.senhaHash
      );

    if (!senhaCorreta) {
      return null;
    }

    const token = this.tokenGerador.gerar({
      id: usuario.id,
      perfil: usuario.perfil
    });

    return { token };
  }
}