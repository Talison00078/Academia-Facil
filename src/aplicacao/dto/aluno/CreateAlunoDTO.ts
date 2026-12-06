export interface CreateAlunoInputDTO {
  idUsuario: string;
  cpf: string;
  dataNascimento: string;
}

export interface CreateAlunoOutputDTO {
  id: string;
}