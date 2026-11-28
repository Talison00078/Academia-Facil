import { exigirInteiro, exigirNaoNegativo, exigirPositivo, exigirTexto } from '../shared/validacoes';
export interface PlanoProps { nome: string; valor: number; duracaoMeses: number; ativo: boolean; }
export class Plano {

  private props: PlanoProps;

  constructor(public readonly id: number, props: PlanoProps) {
    exigirNaoNegativo(props.valor, 'Valor'); exigirInteiro(props.duracaoMeses, 'Duração'); exigirPositivo(props.duracaoMeses, 'Duração');
    this.props = { ...props, nome: exigirTexto(props.nome, 'Nome') };
  }

  get nome() { return this.props.nome; }
  get valor() { return this.props.valor; }
  get duracaoMeses() { return this.props.duracaoMeses; }
  get ativo() { return this.props.ativo; }
  alterarValor(valor: number) { exigirNaoNegativo(valor, 'Valor');
  this.props.valor = valor; }

  desativar() { this.props.ativo = false; }
  ativar() { this.props.ativo = true; }
}
