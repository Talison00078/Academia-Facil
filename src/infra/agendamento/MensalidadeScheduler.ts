import cron from 'node-cron';

import type {
    UseCase
} from '../../aplicacao/usecase/UseCase';

import {
    dataReferenciaBrasilia
} from '../../dominio/shared/datas';

export class MensalidadeScheduler {

    constructor(
        private readonly verificarMensalidades: UseCase<Date, number>
    ) {}

    async executar(): Promise<void> {

        const dataReferencia = dataReferenciaBrasilia();

        const quantidade =
            await this.verificarMensalidades.execute(dataReferencia);

        console.log(
            `[MensalidadeScheduler] ${quantidade} mensalidade(s) vencida(s).`
        );
    }

    async iniciar(): Promise<void> {

        await this.executar();

        cron.schedule(
            '0 0 * * *',
            async () => {
                try {
                    await this.executar();
                } catch (erro) {
                    console.error(
                        '[MensalidadeScheduler] Erro:',
                        erro
                    );
                }
            },
            {
                timezone: 'America/Sao_Paulo',
                noOverlap: true
            }
        );
    }
}