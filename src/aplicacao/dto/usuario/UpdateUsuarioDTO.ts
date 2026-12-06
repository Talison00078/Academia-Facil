import type { FindUsuarioOutputDTO } from './FindUsuarioDTO';

export interface UpdateUsuarioInputDTO {
  id: string;
  nome: string;
  email: string;
  telefone: string;
}

export type UpdateUsuarioOutputDTO = FindUsuarioOutputDTO;