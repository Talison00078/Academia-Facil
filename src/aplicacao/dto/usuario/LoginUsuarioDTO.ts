export interface LoginUsuarioInputDTO {
  email: string;
  senha: string;
}

export interface LoginUsuarioOutputDTO {
  token: string;
}