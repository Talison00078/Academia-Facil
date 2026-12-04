export interface UpdatePlanoInputDTO {
  id: string;
  nome: string;
  valor: number;
  duracaoMeses: number;
  ativo: boolean;
}

export interface UpdatePlanoOutputDTO {
  id: string;
  nome: string;
  valor: number;
  duracaoMeses: number;
  ativo: boolean;
}