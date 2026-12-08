import {
  copiarData,
  exigirData,
  exigirTexto,
  exigirNaoNegativo,
  ErroValidacao
} from '../shared/validacoes';

export type FormaPagamento =
  | 'PIX'
  | 'DINHEIRO'
  | 'CARTAO';

export interface PagamentoProps {
  mensalidadeId: string;
  valor: number;
  dataPagamento: Date;
  formaPagamento: FormaPagamento;
  comprovanteUrl: string | null;
}

export interface PagamentoPersistencia
  extends PagamentoProps {

  id: string;
}

export class Pagamento {

  private readonly props: PagamentoProps;

  private constructor(
    public readonly id: string,
    props: PagamentoProps
  ) {

    exigirNaoNegativo(props.valor, 'Valor');
    exigirData(props.dataPagamento, 'Data de pagamento');

    if (
      !['PIX', 'DINHEIRO', 'CARTAO']
        .includes(props.formaPagamento)
    ) {
      throw new ErroValidacao(
        'Forma de pagamento inválida.'
      );
    }

    const comprovanteUrl =
      props.comprovanteUrl?.trim() || null;

    if (comprovanteUrl && comprovanteUrl.length > 255) {
      throw new ErroValidacao(
        'O comprovante deve possuir até 255 caracteres.'
      );
    }

    this.props = {
      mensalidadeId: exigirTexto(
        props.mensalidadeId,
        'Mensalidade'
      ),
      valor: props.valor,
      dataPagamento: copiarData(props.dataPagamento),
      formaPagamento: props.formaPagamento,
      comprovanteUrl
    };
  }

  static create(
    props: PagamentoProps
  ): Pagamento {

    return new Pagamento(
      globalThis.crypto.randomUUID(),
      props
    );
  }

  static fromPersistence(
    { id, ...props }: PagamentoPersistencia
  ): Pagamento {

    return new Pagamento(id, props);
  }

  toPersistence(): PagamentoPersistencia {

    return {
      id: this.id,
      ...this.props,
      dataPagamento: copiarData(
        this.props.dataPagamento
      )
    };
  }

  get mensalidadeId(): string {
    return this.props.mensalidadeId;
  }

  get valor(): number {
    return this.props.valor;
  }

  get dataPagamento(): Date {
    return copiarData(this.props.dataPagamento);
  }

  get formaPagamento(): FormaPagamento {
    return this.props.formaPagamento;
  }

  get comprovanteUrl(): string | null {
    return this.props.comprovanteUrl;
  }
}