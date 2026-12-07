import { FichaTreino } from '../../../dominio/entidades/FichaTreino';
import { ItemTreino } from '../../../dominio/entidades/ItemTreino';
import { Agendamento } from '../../../dominio/entidades/Agendamento';
import { Reserva } from '../../../dominio/entidades/Reserva';
import { Aviso } from '../../../dominio/entidades/Aviso';
import { UsuarioAviso } from '../../../dominio/entidades/UsuarioAviso';
import type { FichaTreinoRepositorio } from '../../../dominio/repositorios/FichaTreinoRepositorio';
import type { ItemTreinoRepositorio } from '../../../dominio/repositorios/ItemTreinoRepositorio';
import type { AgendamentoRepositorio } from '../../../dominio/repositorios/AgendamentoRepositorio';
import type { ReservaRepositorio } from '../../../dominio/repositorios/ReservaRepositorio';
import type { AvisoRepositorio } from '../../../dominio/repositorios/AvisoRepositorio';
import type { UsuarioAvisoRepositorio } from '../../../dominio/repositorios/UsuarioAvisoRepositorio';
import type { FrequenciaRepositorio } from '../../../dominio/repositorios/FrequenciaRepositorio';

export class CreateFichaTreino {
 constructor(private r:FichaTreinoRepositorio){}
 async execute(i:{idAluno:string;idProfissional:string;dataCriacao:string}){const f=FichaTreino.create({alunoId:i.idAluno,profissionalId:i.idProfissional,dataCriacao:new Date(`${i.dataCriacao}T00:00:00Z`)});await this.r.salvar(f);return{id:f.id};}
}
export class ListFichaTreino {
 constructor(private r:FichaTreinoRepositorio){}
 async execute(i:{idAluno?:string}|void){const fs=i?.idAluno?await this.r.listarPorAluno(i.idAluno):await this.r.listar();return fs.map(f=>({id:f.id,idAluno:f.alunoId,idProfissional:f.profissionalId,dataCriacao:f.dataCriacao.toISOString().slice(0,10),ativa:f.ativa}));}
}
export class AtivarFichaTreino {
 constructor(private r:FichaTreinoRepositorio){}
 async execute(i:{id:string;ativa:boolean}){const f=await this.r.buscarPorId(i.id);if(!f)return null;i.ativa?f.ativar():f.desativar();await this.r.atualizar(f);return{id:f.id,ativa:f.ativa};}
}

export class CreateItemTreino {
 constructor(private r:ItemTreinoRepositorio){}
 async execute(i:{idFichaTreino:string;series:number;repeticoes:number;carga:string}){const x=ItemTreino.create({fichaTreinoId:i.idFichaTreino,series:i.series,repeticoes:i.repeticoes,carga:i.carga});await this.r.salvar(x);return{id:x.id};}
}
export class ListItemTreino {
 constructor(private r:ItemTreinoRepositorio){}
 async execute(i:{idFichaTreino:string}){return(await this.r.listarPorFicha(i.idFichaTreino)).map(x=>({id:x.id,idFichaTreino:x.fichaTreinoId,series:x.series,repeticoes:x.repeticoes,carga:x.carga}));}
}

export class CreateAgendamento {
 constructor(private r:AgendamentoRepositorio){}
 async execute(i:{idProfissional:string;hora:string;diasSemana:number[];tipo:string;capacidade:number}){const a=Agendamento.create({profissionalId:i.idProfissional,hora:i.hora,diasSemana:i.diasSemana,tipo:i.tipo,capacidade:i.capacidade});await this.r.salvar(a);return{id:a.id};}
}
export class ListAgendamento {
 constructor(private r:AgendamentoRepositorio){}
 async execute(){return(await this.r.listar()).map(a=>({id:a.id,idProfissional:a.profissionalId,hora:a.hora,diasSemana:a.diasSemana,tipo:a.tipo,status:a.status,vagasDisponiveis:a.vagasDisponiveis,capacidade:a.capacidade}));}
}
export class CancelarAgendamento {
 constructor(private r:AgendamentoRepositorio){}
 async execute(i:{id:string}){const a=await this.r.buscarPorId(i.id);if(!a)return null;a.cancelar();await this.r.atualizar(a);return{id:a.id,status:a.status};}
}

export class CreateReserva {
 constructor(private r:ReservaRepositorio, private agendamento:AgendamentoRepositorio){}
 async execute(i:{idAgendamento:string;idAluno:string;dataReserva:string}){const a=await this.agendamento.buscarPorId(i.idAgendamento);if(!a)return null;a.reservarVaga();const r=Reserva.create({agendamentoId:i.idAgendamento,alunoId:i.idAluno,dataReserva:new Date(`${i.dataReserva}T00:00:00Z`)});await this.r.salvar(r);await this.agendamento.atualizar(a);return{id:r.id};}
}
export class CancelarReserva {
 constructor(private r:ReservaRepositorio, private agendamento:AgendamentoRepositorio){}
 async execute(i:{id:string}){const r=await this.r.buscarPorId(i.id);if(!r)return null;r.cancelar();const a=await this.agendamento.buscarPorId(r.agendamentoId);if(a)a.liberarVaga();await this.r.atualizar(r);if(a)await this.agendamento.atualizar(a);return{id:r.id,status:r.status};}
}

export class CreateAviso {
 constructor(private r:AvisoRepositorio){}
 async execute(i:{titulo:string;texto:string;destinatario:string;dataPublicacao:string}){const a=Aviso.create({titulo:i.titulo,texto:i.texto,destinatario:i.destinatario,dataPublicacao:new Date(`${i.dataPublicacao}T00:00:00Z`)});await this.r.salvar(a);return{id:a.id};}
}
export class ListAviso {
 constructor(private r:AvisoRepositorio){}
 async execute(){return(await this.r.listar()).map(a=>({id:a.id,titulo:a.titulo,texto:a.texto,destinatario:a.destinatario,dataPublicacao:a.dataPublicacao.toISOString().slice(0,10)}));}
}

export class VincularUsuarioAviso {
 constructor(private r:UsuarioAvisoRepositorio){}
 async execute(i:{idUsuario:string;idAviso:string}){const u=UsuarioAviso.create({usuarioId:i.idUsuario,avisoId:i.idAviso});await this.r.salvar(u);return{id:u.id};}
}

export class ListFrequencia {
 constructor(private r:FrequenciaRepositorio){}
 async execute(i:{idAluno?:string}|void){const fs=i?.idAluno?await this.r.listarPorAluno(i.idAluno):await this.r.listar();return fs.map(f=>({id:f.id,idReserva:f.reservaId,idAluno:f.alunoId,data:f.data.toISOString().slice(0,10),hora:f.hora}));}
}
