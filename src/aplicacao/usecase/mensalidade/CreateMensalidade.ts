import { Mensalidade } from '../../../dominio/entidades/Mensalidade';
import { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { MatriculaRepositorio } from '../../../dominio/repositorios/MatriculaRepositorio';
import { ErroValidacao } from '../../../dominio/shared/validacoes';
import { dataReferenciaBrasilia } from '../../../dominio/shared/datas';

import { CreateMensalidadeInputDTO } from '../../dto/mensalidade/CreateMensalidadeInputDTO';
import { CreateMensalidadeOutputDTO } from '../../dto/mensalidade/CreateMensalidadeOutputDTO';
import { UseCase } from '../UseCase';

export class CreateMensalidade implements
    UseCase<CreateMensalidadeInputDTO, CreateMensalidadeOutputDTO> {

    constructor(
        private readonly mensalidadeRepositorio: MensalidadeRepositorio,
        private readonly matriculaRepositorio: MatriculaRepositorio
    ) {}

    async execute(
        input: CreateMensalidadeInputDTO
    ): Promise<CreateMensalidadeOutputDTO> {

        const matricula = await this.matriculaRepositorio
            .buscarPorId(input.idMatricula);

        if (!matricula) {
            throw new ErroValidacao('Matrícula não encontrada.');
        }

        const hoje = dataReferenciaBrasilia();

        if (
            matricula.status !== 'ATIVA' ||
            matricula.dataVencimento < hoje
        ) {
            throw new ErroValidacao('A matrícula não está ativa.');
        }

        const competencia = new Date(Date.UTC(
            matricula.dataMatricula.getUTCFullYear(),
            matricula.dataMatricula.getUTCMonth(),
            1
        ));

        const existente = await this.mensalidadeRepositorio
            .buscarPorCompetencia(matricula.id, competencia);

        if (existente) {
            throw new ErroValidacao(
                'Já existe uma mensalidade para esta competência.'
            );
        }

        const mensalidade = Mensalidade.create({
            matriculaId: matricula.id,
            competencia,
            valor: matricula.valorContratado,
            dataVencimento: matricula.dataMatricula
        });

        if (hoje > mensalidade.dataVencimento) {
            mensalidade.marcarVencida(hoje);
        }

        await this.mensalidadeRepositorio.salvar(mensalidade);

        return {
            id: mensalidade.id
        };
    }
}