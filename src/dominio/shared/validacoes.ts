export function exigirTexto(valor: string, campo: string): string {
  if (!valor.trim()) throw new Error(`${campo} é obrigatório`);
  return valor.trim();
}
export function exigirPositivo(valor: number, campo: string): void {
  if (!Number.isFinite(valor) || valor <= 0) throw new Error(`${campo} deve ser positivo`);
}
export function exigirNaoNegativo(valor: number, campo: string): void {
  if (!Number.isFinite(valor) || valor < 0) throw new Error(`${campo} não pode ser negativo`);
}
export function exigirInteiro(valor: number, campo: string): void {
  if (!Number.isInteger(valor)) throw new Error(`${campo} deve ser inteiro`);
}
export function exigirData(data: Date, campo: string): void {
  if (!(data instanceof Date) || Number.isNaN(data.getTime())) throw new Error(`${campo} inválida`);
}
export function exigirHorario(hora: string): void {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new Error('Horário deve estar no formato HH:mm');
}
export function exigirEmail(email: string): string {
  const normalizado = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizado)) throw new Error('E-mail inválido');
  return normalizado;
}
export function copiarData(data: Date): Date { return new Date(data.getTime()); }
