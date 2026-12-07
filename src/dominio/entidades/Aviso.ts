import { copiarData, exigirData, exigirTexto } from '../shared/validacoes';
export interface AvisoProps { titulo: string; texto: string; destinatario: string; dataPublicacao: Date; }
export interface AvisoPersistencia extends AvisoProps { id: string; }
export class Aviso {

  private props: AvisoProps;

  private constructor(public readonly id: string, props: AvisoProps) {
    exigirData(props.dataPublicacao, 'Data de publicação');
    this.props = { titulo: exigirTexto(props.titulo, 'Título'), 
    texto: exigirTexto(props.texto, 'Texto'),
    destinatario: exigirTexto(props.destinatario, 'Destinatário'), 
    dataPublicacao: copiarData(props.dataPublicacao) };
  }
  static create(props: AvisoProps): Aviso { return new Aviso(globalThis.crypto.randomUUID(), props); }
  static fromPersistence({ id, ...props }: AvisoPersistencia): Aviso { return new Aviso(id, props); }
  toPersistence(): AvisoPersistencia { return { id: this.id, titulo: this.titulo, texto: this.texto, destinatario: this.destinatario, dataPublicacao: this.dataPublicacao }; }

  get titulo() { return this.props.titulo; }
  get texto() { return this.props.texto; }
  get destinatario() { return this.props.destinatario; }
  get dataPublicacao() { return copiarData(this.props.dataPublicacao); }
  
  editarTexto(texto: string) { this.props.texto = exigirTexto(texto, 'Texto'); }
}
