import { Profissional } from '../../../dominio/entidades/Profissional';
import type { ProfissionalRepositorio } from '../../../dominio/repositorios/ProfissionalRepositorio';
import type { UsuarioRepositorio } from '../../../dominio/repositorios/UsuarioRepositorio';
import { ErroValidacao } from '../../../dominio/shared/validacoes';
import type { CreateProfissionalInputDTO, CreateProfissionalOutputDTO } from '../../dto/profissional/CreateProfissionalDTO';
import type { ProfissionalOutputDTO } from '../../dto/profissional/ProfissionalDTO';
import type { UseCase } from '../UseCase';

export class CreateProfissional implements UseCase<CreateProfissionalInputDTO,CreateProfissionalOutputDTO>{
 constructor(private r:ProfissionalRepositorio,private u:UsuarioRepositorio){}
 async execute(i:CreateProfissionalInputDTO):Promise<CreateProfissionalOutputDTO>{const usuario=await this.u.buscarPorId(i.idUsuario);if(!usuario)throw new ErroValidacao('Usuário não encontrado.');if(!['INSTRUTOR','FUNCIONARIO'].includes(usuario.perfil))throw new ErroValidacao('O usuário precisa possuir perfil INSTRUTOR ou FUNCIONARIO.');if(await this.r.buscarPorUsuario(i.idUsuario))throw new ErroValidacao('Usuário já possui cadastro profissional.');if(await this.r.buscarPorCpf(i.cpf))throw new ErroValidacao('CPF já cadastrado.');const p=Profissional.create({usuarioId:i.idUsuario,cpf:i.cpf,cargo:i.cargo,tipoProfissional:i.tipoProfissional,cref:i.cref});await this.r.salvar(p);return{id:p.id};}
}
export class FindProfissional implements UseCase<{id:string},ProfissionalOutputDTO|null>{
 constructor(private r:ProfissionalRepositorio){}
 async execute(i:{id:string}):Promise<ProfissionalOutputDTO|null>{const p=await this.r.buscarPorId(i.id);return p?{id:p.id,idUsuario:p.usuarioId,cpf:p.cpf,cargo:p.cargo,tipoProfissional:p.tipoProfissional,cref:p.cref}:null;}
}
export class ListProfissional implements UseCase<void,ProfissionalOutputDTO[]>{
 constructor(private r:ProfissionalRepositorio){}
 async execute():Promise<ProfissionalOutputDTO[]>{return(await this.r.listar()).map(p=>({id:p.id,idUsuario:p.usuarioId,cpf:p.cpf,cargo:p.cargo,tipoProfissional:p.tipoProfissional,cref:p.cref}));}
}
export class UpdateProfissional implements UseCase<{id:string;cargo:string;tipoProfissional:string;cref:string},ProfissionalOutputDTO|null>{
 constructor(private r:ProfissionalRepositorio){}
 async execute(i:{id:string;cargo:string;tipoProfissional:string;cref:string}):Promise<ProfissionalOutputDTO|null>{const p=await this.r.buscarPorId(i.id);if(!p)return null;p.alterarCargo(i.cargo);p.alterarTipoProfissional(i.tipoProfissional);p.alterarCref(i.cref);await this.r.atualizar(p);return{id:p.id,idUsuario:p.usuarioId,cpf:p.cpf,cargo:p.cargo,tipoProfissional:p.tipoProfissional,cref:p.cref};}
}
