import { Matricula } from '../../../dominio/entidades/Matricula';
import { Mensalidade } from '../../../dominio/entidades/Mensalidade';

import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import type {
  AlunoRepositorio
} from '../../../dominio/repositorios/AlunoRepositorio';

import type {
  PlanoRepositorio
} from '../../../dominio/repositorios/PlanoRepositorio';

import {
  ErroValidacao
} from '../../../dominio/shared/validacoes';

import {
  dataReferenciaBrasilia
} from '../../../dominio/shared/datas';

import type {
  CreateMatriculaInputDTO,
  CreateMatriculaOutputDTO
} from '../../dto/matricula/CreateMatriculaDTO';

import type { UseCase } from '../UseCase';

export class CreateMatricula implements UseCase<
  CreateMatriculaInputDTO,
  CreateMatriculaOutputDTO
> {

  constructor(
    private readonly matriculaRepositorio: MatriculaRepositorio,
    private readonly alunoRepositorio: AlunoRepositorio,
    private readonly planoRepositorio: PlanoRepositorio
  ) {}

  async execute(
    input: CreateMatriculaInputDTO
  ): Promise<CreateMatriculaOutputDTO> {

    const aluno = await this.alunoRepositorio.buscarPorId(
      input.idAluno
    );

    if (!aluno) {
      throw new ErroValidacao('Aluno não encontrado.');
    }

    const plano = await this.planoRepositorio.buscarPorId(
      input.idPlano
    );

    if (!plano) {
      throw new ErroValidacao('Plano não encontrado.');
    }

    if (!plano.ativo) {
      throw new ErroValidacao('O plano está inativo.');
    }

    // Restrição temporária do MVP
    if (plano.duracaoMeses !== 1) {
      throw new ErroValidacao(
        'Atualmente, somente planos mensais são suportados.'
      );
    }

    const dataMatricula = dataReferenciaBrasilia();

    const matriculaAtiva =
      await this.matriculaRepositorio.buscarAtivaPorAluno(
        aluno.id
      );

    if (matriculaAtiva) {

      if (matriculaAtiva.dataVencimento >= dataMatricula) {
        throw new ErroValidacao(
          'O aluno já possui uma matrícula ativa.'
        );
      }

      matriculaAtiva.marcarVencida();
    }

    const dataVencimento = this.calcularVencimento(
      dataMatricula,
      plano.duracaoMeses
    );

    // Criar matrícula em memória
    const matricula = Matricula.create({
      alunoId: aluno.id,
      planoId: plano.id,
      dataMatricula,
      dataVencimento,
      valorContratado: plano.valor
    });

    // Definir competência da mensalidade
    const competencia = new Date(
      Date.UTC(
        dataMatricula.getUTCFullYear(),
        dataMatricula.getUTCMonth(),
        1
      )
    );

    // Criar mensalidade em memória
    const mensalidade = Mensalidade.create({
      matriculaId: matricula.id,
      competencia,
      valor: matricula.valorContratado,
      dataVencimento: matricula.dataMatricula
    });

    // Persistir as entidades atomicamente
    await this.matriculaRepositorio.salvarSubstituindoVencida(
      matricula,
      matriculaAtiva,
      mensalidade
    );

    return {
      id: matricula.id
    };
  }

  private calcularVencimento(
    inicio: Date,
    meses: number
  ): Date {

    const vencimento = new Date(inicio.getTime());

    const diaOriginal = vencimento.getUTCDate();

    vencimento.setUTCDate(1);

    vencimento.setUTCMonth(
      vencimento.getUTCMonth() + meses
    );

    const ultimoDia = new Date(
      Date.UTC(
        vencimento.getUTCFullYear(),
        vencimento.getUTCMonth() + 1,
        0
      )
    ).getUTCDate();

    vencimento.setUTCDate(
      Math.min(diaOriginal, ultimoDia)
    );

    return vencimento;
  }
}