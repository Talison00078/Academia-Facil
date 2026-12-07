import {
  copiarData,
  exigirData,
  exigirTexto,
  exigirNaoNegativo,
  ErroValidacao
} from '../shared/validacoes';

export type StatusMatricula =
  | 'ATIVA'
  | 'VENCIDA'
  | 'CANCELADA';

export interface MatriculaProps {
  alunoId: string;
  planoId: string;
  dataMatricula: Date;
  dataVencimento: Date;
  valorContratado: number;
  status: StatusMatricula;
}

export interface MatriculaPersistencia extends MatriculaProps {
  id: string;
}

export class Matricula {

  private props: MatriculaProps;

  private constructor(
    public readonly id: string,
    props: MatriculaProps
  ) {
    exigirData(props.dataMatricula, 'Data de matrícula');
    exigirData(props.dataVencimento, 'Data de vencimento');

    exigirNaoNegativo(
      props.valorContratado,
      'Valor contratado'
    );

    if (props.dataVencimento < props.dataMatricula) {
      throw new ErroValidacao(
        'Vencimento anterior à matrícula'
      );
    }

    if (!['ATIVA', 'VENCIDA', 'CANCELADA'].includes(props.status)) {
      throw new ErroValidacao(
        'Status de matrícula inválido'
      );
    }

    this.props = {
      alunoId: exigirTexto(props.alunoId, 'Aluno'),
      planoId: exigirTexto(props.planoId, 'Plano'),
      dataMatricula: copiarData(props.dataMatricula),
      dataVencimento: copiarData(props.dataVencimento),
      valorContratado: props.valorContratado,
      status: props.status
    };
  }

  static create(
    props: Omit<MatriculaProps, 'status'>
  ): Matricula {

    return new Matricula(
      globalThis.crypto.randomUUID(),
      {
        ...props,
        status: 'ATIVA'
      }
    );
  }

  static fromPersistence(
    { id, ...props }: MatriculaPersistencia
  ): Matricula {

    return new Matricula(id, props);
  }

  toPersistence(): MatriculaPersistencia {
    return {
      id: this.id,
      ...this.props,
      dataMatricula: copiarData(this.props.dataMatricula),
      dataVencimento: copiarData(this.props.dataVencimento)
    };
  }

  get alunoId(): string {
    return this.props.alunoId;
  }

  get planoId(): string {
    return this.props.planoId;
  }

  get dataMatricula(): Date {
    return copiarData(this.props.dataMatricula);
  }

  get dataVencimento(): Date {
    return copiarData(this.props.dataVencimento);
  }

  get valorContratado(): number {
    return this.props.valorContratado;
  }

  get status(): StatusMatricula {
    return this.props.status;
  }

  cancelar(): void {

    if (this.props.status === 'CANCELADA') {
      throw new ErroValidacao(
        'Matrícula já cancelada'
      );
    }

    this.props.status = 'CANCELADA';
  }

  marcarVencida(): void {

    if (this.props.status !== 'ATIVA') {
      throw new ErroValidacao(
        'Somente matrículas ativas podem vencer'
      );
    }

    this.props.status = 'VENCIDA';
  }
}