export type ListPlanoInputDTO = void;

export interface ListPlanoOutputDTO {
  planos: {
    id: string;
    nome: string;
    valor: number;
    duracaoMeses: number;
    ativo: boolean;
  }[];
}
