import type {
  Request,
  Response,
  NextFunction
} from 'express';

import type {
  UseCase
} from '../../../../aplicacao/usecase/UseCase';

import type {
  CreatePagamentoInputDTO
} from '../../../../aplicacao/dto/pagamento/CreatePagamentoInputDTO';

import type {
  CreatePagamentoOutputDTO
} from '../../../../aplicacao/dto/pagamento/CreatePagamentoOutputDTO';

import type {
  FindPagamentoInputDTO
} from '../../../../aplicacao/dto/pagamento/FindPagamentoInputDTO';

import type {
  FindPagamentoOutputDTO
} from '../../../../aplicacao/dto/pagamento/FindPagamentoOutputDTO';

import type {
  ListPagamentoOutputDTO
} from '../../../../aplicacao/dto/pagamento/ListPagamentoOutputDTO';

export class PagamentoControle {

  constructor(
    private readonly criarPagamento: UseCase<
      CreatePagamentoInputDTO,
      CreatePagamentoOutputDTO
    >,

    private readonly buscarPagamento: UseCase<
      FindPagamentoInputDTO,
      FindPagamentoOutputDTO | null
    >,

    private readonly listarPagamentos: UseCase<
      void,
      ListPagamentoOutputDTO
    >
  ) {}

  criar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const {
        idMensalidade,
        valor,
        formaPagamento,
        comprovanteUrl
      } = req.body ?? {};

      if (
        typeof idMensalidade !== 'string' ||
        !idMensalidade.trim()
      ) {
        res.status(400).json({
          erro: 'Informe a mensalidade.'
        });
        return;
      }

      if (
        typeof valor !== 'number' ||
        !Number.isFinite(valor) ||
        valor < 0
      ) {
        res.status(400).json({
          erro: 'Informe um valor válido.'
        });
        return;
      }

      if (
        formaPagamento !== 'PIX' &&
        formaPagamento !== 'DINHEIRO' &&
        formaPagamento !== 'CARTAO'
      ) {
        res.status(400).json({
          erro: 'Forma de pagamento inválida.'
        });
        return;
      }

      if (
        comprovanteUrl !== undefined &&
        typeof comprovanteUrl !== 'string'
      ) {
        res.status(400).json({
          erro: 'Comprovante inválido.'
        });
        return;
      }

      const resultado =
        await this.criarPagamento.execute({
          idMensalidade: idMensalidade.trim(),
          valor,
          formaPagamento,
          comprovanteUrl
        });

      res.status(201).json(resultado);

    } catch (erro) {
      next(erro);
    }
  };

  buscar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const { id } = req.params;

      if (
        typeof id !== 'string' ||
        !id.trim()
      ) {
        res.status(400).json({
          erro: 'Informe um identificador válido.'
        });
        return;
      }

      const pagamento =
        await this.buscarPagamento.execute({
          id: id.trim()
        });

      if (!pagamento) {
        res.status(404).json({
          erro: 'Pagamento não encontrado.'
        });
        return;
      }

      res.status(200).json(pagamento);

    } catch (erro) {
      next(erro);
    }
  };

  listar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    try {

      const pagamentos =
        await this.listarPagamentos.execute();

      res.status(200).json(pagamentos);

    } catch (erro) {
      next(erro);
    }
  };
}