import type {
  StatusMatricula
} from '../../../dominio/entidades/Matricula';

export interface FindMatriculaInputDTO {
  id: string;
}

export interface FindMatriculaOutputDTO {
  id: string;
  idAluno: string;
  idPlano: string;
  dataMatricula: string;
  dataVencimento: string;
  valorContratado: number;
  status: StatusMatricula;
}