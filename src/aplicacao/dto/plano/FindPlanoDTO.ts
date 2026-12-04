export interface FindPlanoInputDTO {
  id: string;
}

export interface FindPlanoOutputDTO {
  id: string;
  nome: string;
  valor: number;
  duracaoMeses: number;
  ativo: boolean;
}