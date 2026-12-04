import { exigirInteiro, exigirPositivo, exigirTexto } from '../shared/validacoes';
export interface ItemTreinoProps { fichaTreinoId: string; series: number; repeticoes: number; carga: string; }
export class ItemTreino {

  private props: ItemTreinoProps;

  constructor(public readonly id: string, props: ItemTreinoProps) {

    exigirInteiro(props.series, 'Séries'); exigirPositivo(props.series, 'Séries');
    exigirInteiro(props.repeticoes, 'Repetições'); exigirPositivo(props.repeticoes, 'Repetições');
    this.props = { ...props, carga: exigirTexto(props.carga, 'Carga') };
  }

  get fichaTreinoId() { return this.props.fichaTreinoId; }
  get series() { return this.props.series; }
  get repeticoes() { return this.props.repeticoes; }
  get carga() { return this.props.carga; }
  
  alterarCarga(carga: string) { this.props.carga = exigirTexto(carga, 'Carga'); }
}
