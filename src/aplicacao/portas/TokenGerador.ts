import type { PerfilUsuario } from
  '../../dominio/entidades/Usuario';

export interface TokenPayload {
  id: string;
  perfil: PerfilUsuario;
}

export interface TokenGerador {
  gerar(payload: TokenPayload): string;
}