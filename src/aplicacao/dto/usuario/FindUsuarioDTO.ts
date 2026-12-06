import type { PerfilUsuario } from
  '../../../dominio/entidades/Usuario';

export interface FindUsuarioInputDTO {
  id: string;
}

export interface FindUsuarioOutputDTO {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  perfil: PerfilUsuario;
}