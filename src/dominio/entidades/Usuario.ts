import { exigirEmail, exigirTexto } from '../shared/validacoes';
export type PerfilUsuario = 'ADMIN' | 'GERENTE' | 'FUNCIONARIO' | 'INSTRUTOR' | 'ALUNO';
export interface UsuarioProps { nome: string; email: string; senhaHash: string; telefone: string; perfil: PerfilUsuario; }
export class Usuario {
  private props: UsuarioProps;
  constructor(public readonly id: number, props: UsuarioProps) {
    this.props = { nome: exigirTexto(props.nome, 'Nome'), email: exigirEmail(props.email),
      senhaHash: exigirTexto(props.senhaHash, 'Hash da senha'), telefone: exigirTexto(props.telefone, 'Telefone'), perfil: props.perfil };
  }
  get nome() { return this.props.nome; }

  get email() { return this.props.email; }

  get telefone() { return this.props.telefone; }

  get perfil() { return this.props.perfil; }

  get senhaHash() { return this.props.senhaHash; } 
  
  alterarNome(nome: string) { this.props.nome = exigirTexto(nome, 'Nome'); }
  alterarEmail(email: string) { this.props.email = exigirEmail(email); }
  alterarTelefone(telefone: string) { this.props.telefone = exigirTexto(telefone, 'Telefone'); }
  alterarSenhaHash(hash: string) { this.props.senhaHash = exigirTexto(hash, 'Hash da senha'); }
  alterarPerfil(perfil: PerfilUsuario) { this.props.perfil = perfil; }
}
