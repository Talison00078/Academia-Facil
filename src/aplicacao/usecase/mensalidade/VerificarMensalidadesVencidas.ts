import { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { UseCase } from '../UseCase';

export class VerificarMensalidadesVencidas implements
    UseCase<Date, number> {

    constructor(
        private readonly repositorio: MensalidadeRepositorio
    ) {}

    async execute(dataReferencia: Date): Promise<number> {

        return this.repositorio.marcarVencidas(dataReferencia);
    }
}