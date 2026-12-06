export class ErroValidacao extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroValidacao';
  }
}

export function exigirTexto(valor: string, campo: string): string {
  if (!valor.trim()) throw new ErroValidacao(`${campo} é obrigatório`);
  return valor.trim();
}
export function exigirPositivo(valor: number, campo: string): void {
  if (!Number.isFinite(valor) || valor <= 0) throw new ErroValidacao(`${campo} deve ser positivo`);
}
export function exigirNaoNegativo(valor: number, campo: string): void {
  if (!Number.isFinite(valor) || valor < 0) throw new ErroValidacao(`${campo} não pode ser negativo`);
}
export function exigirInteiro(valor: number, campo: string): void {
  if (!Number.isInteger(valor)) throw new ErroValidacao(`${campo} deve ser inteiro`);
}
export function exigirData(data: Date, campo: string): void {
  if (!(data instanceof Date) || Number.isNaN(data.getTime())) throw new ErroValidacao(`${campo} inválida`);
}
export function exigirHorario(hora: string): void {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new ErroValidacao('Horário deve estar no formato HH:mm');
}
export function exigirEmail(email: string): string {
  const normalizado = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizado)) throw new ErroValidacao('E-mail inválido');
  return normalizado;
}
export function copiarData(data: Date): Date { return new Date(data.getTime()); }
export function exigirCpf(cpf: string): string {
  const valor = cpf.replace(/[.\-\s]/g, '');

  if (
    !/^\d{11}$/.test(valor) ||
    /^(\d)\1{10}$/.test(valor)
  ) {
    throw new ErroValidacao('CPF inválido');
  }

  for (let tamanho = 9; tamanho <= 10; tamanho++) {
    let soma = 0;

    for (let i = 0; i < tamanho; i++) {
      soma += Number(valor[i]) * (tamanho + 1 - i);
    }

    const resto = (soma * 10) % 11;
    const digito = resto === 10 ? 0 : resto;

    if (digito !== Number(valor[tamanho])) {
      throw new ErroValidacao('CPF inválido');
    }
  }

  return valor;
}
