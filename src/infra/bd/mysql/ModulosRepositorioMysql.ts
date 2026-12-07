import type { Pool, RowDataPacket } from 'mysql2/promise';
import { Profissional, type ProfissionalProps } from '../../../dominio/entidades/Profissional';
import { FichaTreino } from '../../../dominio/entidades/FichaTreino';
import { ItemTreino } from '../../../dominio/entidades/ItemTreino';
import { Agendamento } from '../../../dominio/entidades/Agendamento';
import { Reserva } from '../../../dominio/entidades/Reserva';
import { Frequencia } from '../../../dominio/entidades/Frequencia';
import { Aviso } from '../../../dominio/entidades/Aviso';
import { UsuarioAviso } from '../../../dominio/entidades/UsuarioAviso';

export class ProfissionalRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(p: Profissional): Promise<void> { const d=p.toPersistence(); await this.pool.execute('INSERT INTO PROFISSIONAL (id_profissional,id_usuario,cpf,cargo,tipo_profissional,cref) VALUES (?,?,?,?,?,?)',[d.id,d.usuarioId,d.cpf,d.cargo,d.tipoProfissional,d.cref]); }
  async buscarPorId(id: string): Promise<Profissional|null> { const [r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM PROFISSIONAL WHERE id_profissional=?',[id]); return r[0]?this.map(r[0]):null; }
  async buscarPorUsuario(idUsuario: string): Promise<Profissional|null> { const [r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM PROFISSIONAL WHERE id_usuario=?',[idUsuario]); return r[0]?this.map(r[0]):null; }
  async buscarPorCpf(cpf: string): Promise<Profissional|null> { const [r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM PROFISSIONAL WHERE cpf=?',[cpf]); return r[0]?this.map(r[0]):null; }
  async listar(): Promise<Profissional[]> { const [r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM PROFISSIONAL'); return r.map(x=>this.map(x)); }
  async atualizar(p: Profissional): Promise<void> { const d=p.toPersistence(); await this.pool.execute('UPDATE PROFISSIONAL SET cpf=?,cargo=?,tipo_profissional=?,cref=? WHERE id_profissional=?',[d.cpf,d.cargo,d.tipoProfissional,d.cref,d.id]); }
  private map(r: RowDataPacket): Profissional { return Profissional.fromPersistence({id:r.id_profissional,usuarioId:r.id_usuario,cpf:r.cpf,cargo:r.cargo,tipoProfissional:r.tipo_profissional,cref:r.cref}); }
}

export class FichaTreinoRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(f:FichaTreino):Promise<void>{const d=f.toPersistence();await this.pool.execute('INSERT INTO FICHA_TREINO (id_ficha_treino,id_aluno,id_profissional,data_criacao,ativa) VALUES (?,?,?,?,?)',[d.id,d.alunoId,d.profissionalId,d.dataCriacao.toISOString().slice(0,10),d.ativa]);}
  async buscarPorId(id:string):Promise<FichaTreino|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FICHA_TREINO WHERE id_ficha_treino=?',[id]);return r[0]?this.map(r[0]):null;}
  async listarPorAluno(idAluno:string):Promise<FichaTreino[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FICHA_TREINO WHERE id_aluno=?',[idAluno]);return r.map(x=>this.map(x));}
  async listar():Promise<FichaTreino[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FICHA_TREINO');return r.map(x=>this.map(x));}
  async atualizar(f:FichaTreino):Promise<void>{const d=f.toPersistence();await this.pool.execute('UPDATE FICHA_TREINO SET ativa=? WHERE id_ficha_treino=?',[d.ativa,d.id]);}
  private map(r:RowDataPacket):FichaTreino{return FichaTreino.fromPersistence({id:r.id_ficha_treino,alunoId:r.id_aluno,profissionalId:r.id_profissional,dataCriacao:new Date(`${r.data_criacao}T00:00:00Z`),ativa:Boolean(r.ativa)});}
}

export class ItemTreinoRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(i:ItemTreino):Promise<void>{const d=i.toPersistence();await this.pool.execute('INSERT INTO ITEM_TREINO (id_item_treino,id_ficha_treino,series,repeticoes,carga) VALUES (?,?,?,?,?)',[d.id,d.fichaTreinoId,d.series,d.repeticoes,d.carga]);}
  async buscarPorId(id:string):Promise<ItemTreino|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM ITEM_TREINO WHERE id_item_treino=?',[id]);return r[0]?this.map(r[0]):null;}
  async listarPorFicha(idFicha:string):Promise<ItemTreino[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM ITEM_TREINO WHERE id_ficha_treino=?',[idFicha]);return r.map(x=>this.map(x));}
  async atualizar(i:ItemTreino):Promise<void>{const d=i.toPersistence();await this.pool.execute('UPDATE ITEM_TREINO SET series=?,repeticoes=?,carga=? WHERE id_item_treino=?',[d.series,d.repeticoes,d.carga,d.id]);}
  async remover(id:string):Promise<void>{await this.pool.execute('DELETE FROM ITEM_TREINO WHERE id_item_treino=?',[id]);}
  private map(r:RowDataPacket):ItemTreino{return ItemTreino.fromPersistence({id:r.id_item_treino,fichaTreinoId:r.id_ficha_treino,series:r.series,repeticoes:r.repeticoes,carga:r.carga});}
}

export class AgendamentoRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(a:Agendamento):Promise<void>{const d=a.toPersistence();await this.pool.execute('INSERT INTO AGENDAMENTO (id_agendamento,id_profissional,hora,dias_semana,tipo,status,vagas_disponiveis,capacidade) VALUES (?,?,?,?,?,?,?,?)',[d.id,d.profissionalId,d.hora,JSON.stringify(d.diasSemana),d.tipo,d.status,d.vagasDisponiveis,d.capacidade]);}
  async buscarPorId(id:string):Promise<Agendamento|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM AGENDAMENTO WHERE id_agendamento=?',[id]);return r[0]?this.map(r[0]):null;}
  async listar():Promise<Agendamento[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM AGENDAMENTO');return r.map(x=>this.map(x));}
  async atualizar(a:Agendamento):Promise<void>{const d=a.toPersistence();await this.pool.execute('UPDATE AGENDAMENTO SET status=?,vagas_disponiveis=? WHERE id_agendamento=?',[d.status,d.vagasDisponiveis,d.id]);}
  private map(r:RowDataPacket):Agendamento{const dias=typeof r.dias_semana==='string'?JSON.parse(r.dias_semana):r.dias_semana;return Agendamento.fromPersistence({id:r.id_agendamento,profissionalId:r.id_profissional,hora:typeof r.hora==='string'?r.hora:`${String(r.hora).padStart(8,'0')}`,diasSemana:dias,tipo:r.tipo,status:r.status,vagasDisponiveis:r.vagas_disponiveis,capacidade:r.capacidade});}
}

export class ReservaRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(r:Reserva):Promise<void>{const d=r.toPersistence();await this.pool.execute('INSERT INTO RESERVA (id_reserva,id_agendamento,id_aluno,data_reserva,status) VALUES (?,?,?,?,?)',[d.id,d.agendamentoId,d.alunoId,d.dataReserva.toISOString().slice(0,10),d.status]);}
  async buscarPorId(id:string):Promise<Reserva|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM RESERVA WHERE id_reserva=?',[id]);return r[0]?this.map(r[0]):null;}
  async listarPorAluno(idAluno:string):Promise<Reserva[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM RESERVA WHERE id_aluno=?',[idAluno]);return r.map(x=>this.map(x));}
  async listar():Promise<Reserva[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM RESERVA');return r.map(x=>this.map(x));}
  async atualizar(r:Reserva):Promise<void>{const d=r.toPersistence();await this.pool.execute('UPDATE RESERVA SET status=? WHERE id_reserva=?',[d.status,d.id]);}
  private map(r:RowDataPacket):Reserva{return Reserva.fromPersistence({id:r.id_reserva,agendamentoId:r.id_agendamento,alunoId:r.id_aluno,dataReserva:new Date(`${r.data_reserva}T00:00:00Z`),status:r.status});}
}

export class FrequenciaRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(f:Frequencia):Promise<void>{const d=f.toPersistence();await this.pool.execute('INSERT INTO FREQUENCIA (id_frequencia,id_reserva,id_aluno,data_frequencia,hora) VALUES (?,?,?,?,?)',[d.id,d.reservaId,d.alunoId,d.data.toISOString().slice(0,10),d.hora]);}
  async buscarPorId(id:string):Promise<Frequencia|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FREQUENCIA WHERE id_frequencia=?',[id]);return r[0]?this.map(r[0]):null;}
  async listarPorAluno(idAluno:string):Promise<Frequencia[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FREQUENCIA WHERE id_aluno=?',[idAluno]);return r.map(x=>this.map(x));}
  async listar():Promise<Frequencia[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM FREQUENCIA');return r.map(x=>this.map(x));}
  private map(r:RowDataPacket):Frequencia{return Frequencia.fromPersistence({id:r.id_frequencia,reservaId:r.id_reserva,alunoId:r.id_aluno,data:new Date(`${r.data_frequencia}T00:00:00Z`),hora:r.hora});}
}

export class AvisoRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(a:Aviso):Promise<void>{const d=a.toPersistence();await this.pool.execute('INSERT INTO AVISO (id_aviso,titulo,texto,destinatario,data_publicacao) VALUES (?,?,?,?,?)',[d.id,d.titulo,d.texto,d.destinatario,d.dataPublicacao.toISOString().slice(0,10)]);}
  async buscarPorId(id:string):Promise<Aviso|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM AVISO WHERE id_aviso=?',[id]);return r[0]?this.map(r[0]):null;}
  async listar():Promise<Aviso[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM AVISO');return r.map(x=>this.map(x));}
  async atualizar(a:Aviso):Promise<void>{const d=a.toPersistence();await this.pool.execute('UPDATE AVISO SET titulo=?,texto=?,destinatario=? WHERE id_aviso=?',[d.titulo,d.texto,d.destinatario,d.id]);}
  private map(r:RowDataPacket):Aviso{return Aviso.fromPersistence({id:r.id_aviso,titulo:r.titulo,texto:r.texto,destinatario:r.destinatario,dataPublicacao:new Date(`${r.data_publicacao}T00:00:00Z`)});}
}

export class UsuarioAvisoRepositorioMysql {
  constructor(private readonly pool: Pool) {}
  async salvar(u:UsuarioAviso):Promise<void>{const d=u.toPersistence();await this.pool.execute('INSERT INTO USUARIO_AVISO (id_usuario_aviso,id_usuario,id_aviso) VALUES (?,?,?)',[d.id,d.usuarioId,d.avisoId]);}
  async buscarPorId(id:string):Promise<UsuarioAviso|null>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM USUARIO_AVISO WHERE id_usuario_aviso=?',[id]);return r[0]?this.map(r[0]):null;}
  async listarPorUsuario(idUsuario:string):Promise<UsuarioAviso[]>{const[r]=await this.pool.execute<RowDataPacket[]>('SELECT * FROM USUARIO_AVISO WHERE id_usuario=?',[idUsuario]);return r.map(x=>this.map(x));}
  async remover(id:string):Promise<void>{await this.pool.execute('DELETE FROM USUARIO_AVISO WHERE id_usuario_aviso=?',[id]);}
  private map(r:RowDataPacket):UsuarioAviso{return UsuarioAviso.fromPersistence({id:r.id_usuario_aviso,usuarioId:r.id_usuario,avisoId:r.id_aviso});}
}
