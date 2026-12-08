import type { UseCase } from '../UseCase';

import type {
  CreatePagamentoInputDTO
} from '../../dto/pagamento/CreatePagamentoInputDTO';

import type {
  CreatePagamentoOutputDTO
} from '../../dto/pagamento/CreatePagamentoOutputDTO';

import { Pagamento } from '../../../dominio/entidades/Pagamento';

import type {
  PagamentoRepositorio
} from '../../../dominio/repositorios/PagamentoRepositorio';

import type {
  MensalidadeRepositorio
} from '../../../dominio/repositorios/MensalidadeRepositorio';

import type {
  MatriculaRepositorio
} from '../../../dominio/repositorios/MatriculaRepositorio';

import {
  ErroValidacao
} from '../../../dominio/shared/validacoes';

import {
  dataReferenciaBrasilia
} from '../../../dominio/shared/datas';

export class CreatePagamento implements UseCase<
  CreatePagamentoInputDTO,
  CreatePagamentoOutputDTO
> {

  constructor(
    private readonly pagamentoRepositorio: PagamentoRepositorio,
    private readonly mensalidadeRepositorio: MensalidadeRepositorio,
    private readonly matriculaRepositorio: MatriculaRepositorio
  ) {}

  async execute(
    input: CreatePagamentoInputDTO
  ): Promise<CreatePagamentoOutputDTO> {

    const mensalidade =
      await this.mensalidadeRepositorio.buscarPorId(
        input.idMensalidade
      );

    if (!mensalidade) {
      throw new ErroValidacao(
        'Mensalidade não encontrada.'
      );
    }

    const matricula =
      await this.matriculaRepositorio.buscarPorId(
        mensalidade.matriculaId
      );

    if (!matricula) {
      throw new ErroValidacao(
        'Matrícula não encontrada.'
      );
    }

    const hoje = dataReferenciaBrasilia();

    if (
      matricula.status !== 'ATIVA' ||
      matricula.dataMatricula > hoje ||
      matricula.dataVencimento < hoje
    ) {
      throw new ErroValidacao(
        'A matrícula não está vigente.'
      );
    }

    if (
      mensalidade.status !== 'PENDENTE' &&
      mensalidade.status !== 'VENCIDA'
    ) {
      throw new ErroValidacao(
        'Esta mensalidade não pode ser paga.'
      );
    }

    if (input.valor !== mensalidade.valor) {
      throw new ErroValidacao(
        'O valor pago deve corresponder ao valor integral da mensalidade.'
      );
    }

    const pagamentoExistente =
      await this.pagamentoRepositorio.buscarPorMensalidade(
        mensalidade.id
      );

    if (pagamentoExistente) {
      throw new ErroValidacao(
        'Esta mensalidade já possui um pagamento.'
      );
    }

    const pagamento = Pagamento.create({
      mensalidadeId: mensalidade.id,
      valor: input.valor,
      dataPagamento: hoje,
      formaPagamento: input.formaPagamento,
      comprovanteUrl: input.comprovanteUrl ?? null
    });

    await this.pagamentoRepositorio.registrarComQuitacao(
      pagamento
    );

    return {
      id: pagamento.id
    };
  }
}