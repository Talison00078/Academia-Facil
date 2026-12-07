import cron from 'node-cron';
import type { UseCase } from '../../aplicacao/usecase/UseCase';
import { dataReferenciaBrasilia } from '../../dominio/shared/datas';

export class MatriculaScheduler {
  constructor(
    private readonly verificarMatriculas: UseCase<Date, number>
  ) {}

  async executar(): Promise<void> {
    const dataReferencia = dataReferenciaBrasilia();

    const quantidade =
        await this.verificarMatriculas.execute(dataReferencia);

    console.log(
        `[MatriculaScheduler] ${quantidade} matrícula(s) vencida(s).`
        );
    }

  async iniciar(): Promise<void> {
    await this.executar();

    cron.schedule('0 0 * * *', async () => {
      try {
        await this.executar();
      } catch (erro) {
        console.error('[MatriculaScheduler] Erro:', erro);
      }
    }, {
      timezone: 'America/Sao_Paulo',
      noOverlap: true
    });
  }
}