import type { FindAlunoOutputDTO } from './FindAlunoDTO';

export interface UpdateAlunoInputDTO {
  id: string;
  cpf: string;
  dataNascimento: string;
}

export type UpdateAlunoOutputDTO = FindAlunoOutputDTO;