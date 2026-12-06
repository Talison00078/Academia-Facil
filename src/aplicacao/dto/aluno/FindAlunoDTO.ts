export interface FindAlunoInputDTO {
  id: string;
}

export interface FindAlunoOutputDTO {
  id: string;
  idUsuario: string;
  cpf: string;
  dataNascimento: string;
}