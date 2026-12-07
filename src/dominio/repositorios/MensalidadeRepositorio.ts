import { Mensalidade } from '../entidades/Mensalidade';

export interface MensalidadeRepositorio {

    salvar(mensalidade: Mensalidade): Promise<void>;

    buscarPorId(id: string): Promise<Mensalidade | null>;

    buscarPorCompetencia(
        matriculaId: string,
        competencia: Date
    ): Promise<Mensalidade | null>;

    buscarPagaAtualPorMatricula(
        matriculaId: string
    ): Promise<Mensalidade | null>;

    listarPorMatricula(
        matriculaId: string
    ): Promise<Mensalidade[]>;

    listar(): Promise<Mensalidade[]>;

    atualizar(mensalidade: Mensalidade): Promise<void>;

    marcarVencidas(dataReferencia: Date): Promise<number>;
}