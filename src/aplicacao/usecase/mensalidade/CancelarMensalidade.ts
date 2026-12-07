import { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { CancelarMensalidadeInputDTO } from '../../dto/mensalidade/CancelarMensalidadeInputDTO';
import { CancelarMensalidadeOutputDTO } from '../../dto/mensalidade/CancelarMensalidadeOutputDTO';
import { UseCase } from '../UseCase';

export class CancelarMensalidade implements
    UseCase<CancelarMensalidadeInputDTO, CancelarMensalidadeOutputDTO | null> {

    constructor(
        private readonly repositorio: MensalidadeRepositorio
    ) {}

    async execute(
        input: CancelarMensalidadeInputDTO
    ): Promise<CancelarMensalidadeOutputDTO | null> {

        const mensalidade = await this.repositorio
            .buscarPorId(input.id);

        if (!mensalidade) {
            return null;
        }

        mensalidade.cancelar();

        await this.repositorio.atualizar(mensalidade);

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