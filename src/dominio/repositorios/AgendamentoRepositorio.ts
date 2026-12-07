import type { Agendamento } from '../entidades/Agendamento';
export interface AgendamentoRepositorio {
  salvar(agendamento: Agendamento): Promise<void>;
  buscarPorId(id: string): Promise<Agendamento | null>;
  listar(): Promise<Agendamento[]>;
  atualizar(agendamento: Agendamento): Promise<void>;
}
