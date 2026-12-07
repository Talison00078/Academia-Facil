import type { Reserva } from '../entidades/Reserva';
export interface ReservaRepositorio {
  salvar(reserva: Reserva): Promise<void>;
  buscarPorId(id: string): Promise<Reserva | null>;
  listarPorAluno(idAluno: string): Promise<Reserva[]>;
  listar(): Promise<Reserva[]>;
  atualizar(reserva: Reserva): Promise<void>;
}
