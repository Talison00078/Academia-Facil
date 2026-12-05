import { Usuario } from '../../../dominio/entidades/Usuario';
import type { UsuarioRepositorio } from '../../../dominio/repositorios/UsuarioRepositorio';
import type { SenhaHasher } from '../../portas/SenhaHasher';
import type { CreateUsuarioInputDTO } from '../../dto/usuario/CreateUsuarioInputDTO';
import type { CreateUsuarioOutputDTO } from '../../dto/usuario/CreateUsuarioOutputDTO';
import type { UseCase } from '../UseCase';
import { ErroValidacao } from '../../../dominio/shared/validacoes';

export class CreateUsuario implements
  UseCase<CreateUsuarioInputDTO, CreateUsuarioOutputDTO> {

  constructor(
    private readonly usuarioRepositorio: UsuarioRepositorio,
    private readonly senhaHasher: SenhaHasher
  ) {}

  async execute(
    input: CreateUsuarioInputDTO
  ): Promise<CreateUsuarioOutputDTO> {

    const email = input.email.trim().toLowerCase();

    const existente =
      await this.usuarioRepositorio.buscarPorEmail(email);

    if (existente) {
      throw new ErroValidacao('E-mail já cadastrado.');
    }

    if (input.senha.length < 8) {
      throw new ErroValidacao(
        'A senha deve possuir pelo menos 8 caracteres.'
      );
    }

    const senhaHash =
      await this.senhaHasher.gerarHash(input.senha);

    const usuario = Usuario.create({
      nome: input.nome,
      email,
      senhaHash,
      telefone: input.telefone,
      perfil: 'ALUNO'
    });

    await this.usuarioRepositorio.salvar(usuario);

    return {
      id: usuario.id
    };
  }
}