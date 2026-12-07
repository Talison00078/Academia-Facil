import type { FrequenciaRepositorio } from '../../../dominio/repositorios/FrequenciaRepositorio';
import type { ReservaRepositorio } from '../../../dominio/repositorios/ReservaRepositorio';
import type { MatriculaRepositorio } from '../../../dominio/repositorios/MatriculaRepositorio';
import type { MensalidadeRepositorio } from '../../../dominio/repositorios/MensalidadeRepositorio';
import { Frequencia } from '../../../dominio/entidades/Frequencia';
import { ErroValidacao } from '../../../dominio/shared/validacoes';
import type { CreateFrequenciaInputDTO, CreateFrequenciaOutputDTO } from '../../dto/frequencia/CreateFrequenciaDTO';
import type { UseCase } from '../UseCase';

export class CreateFrequencia implements UseCase<CreateFrequenciaInputDTO, CreateFrequenciaOutputDTO> {
  constructor(
    private readonly frequenciaRepositorio: FrequenciaRepositorio,
    private readonly reservaRepositorio: ReservaRepositorio,
    private readonly matriculaRepositorio: MatriculaRepositorio,
    private readonly mensalidadeRepositorio: MensalidadeRepositorio
  ) {}

  async execute(input: CreateFrequenciaInputDTO): Promise<CreateFrequenciaOutputDTO> {
    const reserva = await this.reservaRepositorio.buscarPorId(input.idReserva);
    if (!reserva) throw new ErroValidacao('Reserva não encontrada.');
    if (reserva.status !== 'CONFIRMADA') throw new ErroValidacao('Reserva não está confirmada.');
    if (reserva.alunoId !== input.idAluno) throw new ErroValidacao('A reserva não pertence ao aluno.');

    const matricula = await this.matriculaRepositorio.buscarAtivaPorAluno(input.idAluno);
    const mensalidade = matricula
      ? await this.mensalidadeRepositorio.buscarPagaAtualPorMatricula(matricula.id)
      : null;

    if (
      !matricula ||
      matricula.status !== 'ATIVA' ||
      !mensalidade ||
      mensalidade.status !== 'PAGA'
    ) {
      throw new ErroValidacao(
        'Aluno não possui matrícula ativa e mensalidade paga.'
      );
    }

    const data = new Date(`${input.data}T00:00:00Z`);
    if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== input.data) {
      throw new ErroValidacao('Data da frequência inválida.');
    }

    const frequencia = Frequencia.create({
      reservaId: reserva.id,
      alunoId: input.idAluno,
      data,
      hora: input.hora
    });

    await this.frequenciaRepositorio.salvar(frequencia);
    return { id: frequencia.id };
  }
}
