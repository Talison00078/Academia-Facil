import { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { ListMensalidadeOutputDTO } from '../../dto/mensalidade/ListMensalidadeOutputDTO';
import { UseCase } from '../UseCase';

export class ListMensalidade implements
    UseCase<void, ListMensalidadeOutputDTO> {

    constructor(
        private readonly repositorio: MensalidadeRepositorio
    ) {}

    async execute(): Promise<ListMensalidadeOutputDTO> {

        const mensalidades = await this.repositorio.listar();

        return mensalidades.map(mensalidade => ({
            id: mensalidade.id,
            idMatricula: mensalidade.matriculaId,
            competencia: mensalidade.competencia.toISOString().slice(0, 10),
            valor: mensalidade.valor,
            dataVencimento: mensalidade.dataVencimento.toISOString().slice(0, 10),
            status: mensalidade.status
        }));
    }
}