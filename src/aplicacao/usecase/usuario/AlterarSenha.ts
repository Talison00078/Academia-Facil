import type { UsuarioRepositorio } from
  '../../../dominio/repositorios/UsuarioRepositorio';

import type { SenhaHasher } from
  '../../portas/SenhaHasher';

import type {
  AlterarSenhaInputDTO,
  AlterarSenhaOutputDTO
} from '../../dto/usuario/AlterarSenhaDTO';

import { ErroValidacao } from
  '../../../dominio/shared/validacoes';

import type { UseCase } from '../UseCase';

export class AlterarSenha implements
  UseCase<AlterarSenhaInputDTO, AlterarSenhaOutputDTO | null> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio,
    private readonly senhaHasher: SenhaHasher
  ) {}

  async execute(
    input: AlterarSenhaInputDTO
  ): Promise<AlterarSenhaOutputDTO | null> {

    const usuario =
      await this.usuarioRepositorio.buscarPorId(input.id);

    if (!usuario) {
      return null;
    }

    const senhaCorreta = await this.senhaHasher.comparar(
      input.senhaAtual,
      usuario.senhaHash
    );

    if (!senhaCorreta) {
      throw new ErroValidacao('Senha atual incorreta.');
    }

    if (input.novaSenha.length < 8) {
      throw new ErroValidacao(
        'A nova senha deve possuir pelo menos 8 caracteres.'
      );
    }

    const novoHash = await this.senhaHasher.gerarHash(
      input.novaSenha
    );

    usuario.alterarSenhaHash(novoHash);

    await this.usuarioRepositorio.atualizar(usuario);

    return {
      sucesso: true
    };
  }
}