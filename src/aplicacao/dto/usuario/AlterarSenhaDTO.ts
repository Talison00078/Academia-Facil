export interface AlterarSenhaInputDTO {
  id: string;
  senhaAtual: string;
  novaSenha: string;
}

export interface AlterarSenhaOutputDTO {
  sucesso: boolean;
}