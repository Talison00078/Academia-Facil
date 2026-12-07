import { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { FindMensalidadeInputDTO } from '../../dto/mensalidade/FindMensalidadeInputDTO';
import { FindMensalidadeOutputDTO } from '../../dto/mensalidade/FindMensalidadeOutputDTO';
import { UseCase } from '../UseCase';

export class FindMensalidade implements
    UseCase<FindMensalidadeInputDTO, FindMensalidadeOutputDTO | null> {

    constructor(
        private readonly repositorio: MensalidadeRepositorio
    ) {}

    async execute(
        input: FindMensalidadeInputDTO
    ): Promise<FindMensalidadeOutputDTO | null> {

        const mensalidade = await this.repositorio
            .buscarPorId(input.id);

        if (!mensalidade) {
            return null;
        }

        return {
            id: mensalidade.id,
            idMatricula: mensalidade.matriculaId,
            competencia: mensalidade.competencia.toISOString().slice(0, 10),
            valor: mensalidade.valor,
            dataVencimento: mensalidade.dataVencimento.toISOString().slice(0, 10),
            status: mensalidade.status
        };
    }
}