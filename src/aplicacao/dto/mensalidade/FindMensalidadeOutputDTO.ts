import { StatusMensalidade } from '../../../dominio/entidades/Mensalidade';

export interface FindMensalidadeOutputDTO {
    id: string;
    idMatricula: string;
    competencia: string;
    valor: number;
    dataVencimento: string;
    status: StatusMensalidade;
}