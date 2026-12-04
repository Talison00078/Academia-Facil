import { exigirInteiro, exigirNaoNegativo, exigirPositivo, exigirTexto } from '../shared/validacoes';
export interface PlanoProps { nome: string; valor: number; duracaoMeses: number; ativo: boolean; }
export interface PlanoPersistencia extends PlanoProps { id: string; }
export class Plano {
  private props: PlanoProps;

  private constructor(public readonly id: string, props: PlanoProps) {
    exigirNaoNegativo(props.valor, 'Valor');
    exigirInteiro(props.duracaoMeses, 'Duração');
    exigirPositivo(props.duracaoMeses, 'Duração');
    this.props = { ...props, nome: exigirTexto(props.nome, 'Nome') };
  }

  static create(props: Omit<PlanoProps, 'ativo'>): Plano {
    // ID e estado inicial pertencem à regra de domínio, não ao cliente HTTP.
    return new Plano(globalThis.crypto.randomUUID(), { ...props, ativo: false });
  }

  static fromPersistence({ id, ...props }: PlanoPersistencia): Plano {
    return new Plano(id, props);
  }

  toPersistence(): PlanoPersistencia {
    return { id: this.id, ...this.props };
  }

  get nome() { return this.props.nome; }
  get valor() { return this.props.valor; }
  get duracaoMeses() { return this.props.duracaoMeses; }
  get ativo() { return this.props.ativo; }

  alterarNome(nome: string) { this.props.nome = exigirTexto(nome, 'Nome'); }

  alterarValor(valor: number) {
    exigirNaoNegativo(valor, 'Valor');
    this.props.valor = valor;
  }

  alterarDuracaoMeses(duracaoMeses: number) {
    exigirInteiro(duracaoMeses, 'Duração');
    exigirPositivo(duracaoMeses, 'Duração');
    this.props.duracaoMeses = duracaoMeses;
  }

  desativar() { this.props.ativo = false; }
  ativar() { this.props.ativo = true; }
}
