import { copiarData, exigirData, exigirTexto } from '../shared/validacoes';
export interface AvisoProps { titulo: string; texto: string; destinatario: string; dataPublicacao: Date; }
export class Aviso {

  private props: AvisoProps;

  constructor(public readonly id: number, props: AvisoProps) {
    exigirData(props.dataPublicacao, 'Data de publicação');
    this.props = { titulo: exigirTexto(props.titulo, 'Título'), 
    texto: exigirTexto(props.texto, 'Texto'),
    destinatario: exigirTexto(props.destinatario, 'Destinatário'), 
    dataPublicacao: copiarData(props.dataPublicacao) };
  }

  get titulo() { return this.props.titulo; }
  get texto() { return this.props.texto; }
  get destinatario() { return this.props.destinatario; }
  get dataPublicacao() { return copiarData(this.props.dataPublicacao); }
  
  editarTexto(texto: string) { this.props.texto = exigirTexto(texto, 'Texto'); }
}
