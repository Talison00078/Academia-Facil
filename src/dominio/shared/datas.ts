export function dataReferenciaBrasilia(
  agora: Date = new Date()
): Date {

  const dataLocal = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(agora);

  return new Date(`${dataLocal}T00:00:00Z`);
}