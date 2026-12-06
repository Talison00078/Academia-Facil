import {
  copiarData,
  exigirData,
  exigirTexto,
  exigirCpf,
  ErroValidacao
} from '../shared/validacoes';

export interface AlunoProps {
  usuarioId: string;
  cpf: string;
  dataNascimento: Date;
}

export interface AlunoPersistencia extends AlunoProps {
  id: string;
}

export class Aluno {

  private props: AlunoProps;

  private constructor(
    public readonly id: string,
    props: AlunoProps
  ) {
    this.props = {
      usuarioId: exigirTexto(props.usuarioId, 'Usuário'),
      cpf: exigirCpf(props.cpf),
      dataNascimento: Aluno.validarDataNascimento(
        props.dataNascimento
      )
    };
  }

  static create(props: AlunoProps): Aluno {
    return new Aluno(
      globalThis.crypto.randomUUID(),
      props
    );
  }

  static fromPersistence(
    { id, ...props }: AlunoPersistencia
  ): Aluno {
    return new Aluno(id, props);
  }

  toPersistence(): AlunoPersistencia {
    return {
      id: this.id,
      ...this.props,
      dataNascimento: copiarData(this.props.dataNascimento)
    };
  }

  get usuarioId(): string {
    return this.props.usuarioId;
  }

  get cpf(): string {
    return this.props.cpf;
  }

  get dataNascimento(): Date {
    return copiarData(this.props.dataNascimento);
  }

  alterarCpf(cpf: string): void {
    this.props.cpf = exigirCpf(cpf);
  }

  alterarDataNascimento(data: Date): void {
    this.props.dataNascimento =
      Aluno.validarDataNascimento(data);
  }

  private static validarDataNascimento(data: Date): Date {
    exigirData(data, 'Data de nascimento');

    if (data.getTime() > Date.now()) {
      throw new ErroValidacao(
        'A data de nascimento não pode ser futura'
      );
    }

    return copiarData(data);
  }
}