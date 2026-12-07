import {
    copiarData,
    exigirData,
    exigirTexto,
    exigirNaoNegativo,
    ErroValidacao
} from '../shared/validacoes';

export type StatusMensalidade =
    | 'PENDENTE'
    | 'PAGA'
    | 'VENCIDA'
    | 'CANCELADA';

export interface MensalidadeProps {
    matriculaId: string;
    competencia: Date;
    valor: number;
    dataVencimento: Date;
    status: StatusMensalidade;
}

export interface MensalidadePersistencia
    extends MensalidadeProps {
    id: string;
}

export class Mensalidade {

    private props: MensalidadeProps;

    private constructor(
        public readonly id: string,
        props: MensalidadeProps
    ) {

        exigirData(props.competencia, 'Competência');

        exigirData(
            props.dataVencimento,
            'Data de vencimento'
        );

        exigirNaoNegativo(props.valor, 'Valor');

        if (props.competencia.getUTCDate() !== 1) {
            throw new ErroValidacao(
                'A competência deve representar o primeiro dia do mês.'
            );
        }

        if (![
            'PENDENTE',
            'PAGA',
            'VENCIDA',
            'CANCELADA'
        ].includes(props.status)) {
            throw new ErroValidacao(
                'Status de mensalidade inválido.'
            );
        }

        this.props = {
            matriculaId: exigirTexto(
                props.matriculaId,
                'Matrícula'
            ),
            competencia: copiarData(props.competencia),
            valor: props.valor,
            dataVencimento: copiarData(props.dataVencimento),
            status: props.status
        };
    }

    static create(
        props: Omit<MensalidadeProps, 'status'>
    ): Mensalidade {

        return new Mensalidade(
            globalThis.crypto.randomUUID(),
            {
                ...props,
                status: 'PENDENTE'
            }
        );
    }

    static fromPersistence(
        { id, ...props }: MensalidadePersistencia
    ): Mensalidade {

        return new Mensalidade(id, props);
    }

    toPersistence(): MensalidadePersistencia {

        return {
            id: this.id,
            ...this.props,
            competencia: copiarData(this.props.competencia),
            dataVencimento: copiarData(
                this.props.dataVencimento
            )
        };
    }

    get matriculaId(): string {
        return this.props.matriculaId;
    }

    get competencia(): Date {
        return copiarData(this.props.competencia);
    }

    get valor(): number {
        return this.props.valor;
    }

    get dataVencimento(): Date {
        return copiarData(this.props.dataVencimento);
    }

    get status(): StatusMensalidade {
        return this.props.status;
    }

    marcarPaga(): void {

        if (
            this.props.status !== 'PENDENTE' &&
            this.props.status !== 'VENCIDA'
        ) {
            throw new ErroValidacao(
                'Esta mensalidade não pode ser paga.'
            );
        }

        this.props.status = 'PAGA';
    }

    marcarVencida(dataReferencia: Date): void {

        exigirData(dataReferencia, 'Data de referência');

        if (this.props.status !== 'PENDENTE') {
            throw new ErroValidacao(
                'Somente mensalidades pendentes podem vencer.'
            );
        }

        if (dataReferencia <= this.props.dataVencimento) {
            throw new ErroValidacao(
                'A mensalidade ainda não venceu.'
            );
        }

        this.props.status = 'VENCIDA';
    }

    cancelar(): void {
      if (
          this.props.status !== 'PENDENTE' &&
          this.props.status !== 'VENCIDA'
      ) {
          throw new ErroValidacao(
              'Esta mensalidade não pode ser cancelada.'
          );
      }

      this.props.status = 'CANCELADA';
  }
}