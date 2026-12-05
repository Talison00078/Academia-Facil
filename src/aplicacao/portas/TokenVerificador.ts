import type { TokenPayload } from './TokenGerador';

export interface TokenVerificador {
  verificar(token: string): TokenPayload | null;
}