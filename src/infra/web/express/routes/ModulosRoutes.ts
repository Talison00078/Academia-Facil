import { Router } from 'express';
import type { TokenVerificador } from '../../../../aplicacao/portas/TokenVerificador';
import type { UseCase } from '../../../../aplicacao/usecase/UseCase';
import type { FindUsuarioInputDTO,FindUsuarioOutputDTO } from '../../../../aplicacao/dto/usuario/FindUsuarioDTO';
import { criarAutenticacao } from '../middlewares/autenticar';
import { autorizar } from '../middlewares/autorizar';
import { ModulosControle } from '../controle/ModulosControle';

export function criarModulosRoutes(c:ModulosControle,t:TokenVerificador,buscarUsuario:UseCase<FindUsuarioInputDTO,FindUsuarioOutputDTO|null>):Router{
 const r=Router(); const autenticar=criarAutenticacao(t,buscarUsuario);
 r.post('/profissionais',autenticar,autorizar('ADMIN','GERENTE'),c.profissionalCriar);
 r.get('/profissionais',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR','FUNCIONARIO'),c.profissionalListar);
 r.get('/profissionais/:id',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR','FUNCIONARIO'),c.profissionalBuscar);
 r.put('/profissionais/:id',autenticar,autorizar('ADMIN','GERENTE'),c.profissionalAtualizar);
 r.post('/fichas-treino',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR'),c.fichaCriar);
 r.get('/fichas-treino',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR','ALUNO'),c.fichaListar);
 r.put('/fichas-treino/:id/ativa',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR'),c.fichaAtivar);
 r.post('/itens-treino',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR'),c.itemCriar);
 r.get('/fichas-treino/:idFichaTreino/itens',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR','ALUNO'),c.itemListar);
 r.post('/agendamentos',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR'),c.agendamentoCriar);
 r.get('/agendamentos',autenticar,c.agendamentoListar);
 r.put('/agendamentos/:id/cancelar',autenticar,autorizar('ADMIN','GERENTE','INSTRUTOR'),c.agendamentoCancelar);
 r.post('/reservas',autenticar,autorizar('ADMIN','GERENTE','ALUNO'),c.reservaCriar);
 r.put('/reservas/:id/cancelar',autenticar,autorizar('ADMIN','GERENTE','ALUNO'),c.reservaCancelar);
 r.post('/frequencias',autenticar,autorizar('ADMIN','GERENTE','FUNCIONARIO','ALUNO'),c.frequenciaCriar);
 r.get('/frequencias',autenticar,autorizar('ADMIN','GERENTE','FUNCIONARIO'),c.frequenciaListar);
 r.post('/avisos',autenticar,autorizar('ADMIN','GERENTE','FUNCIONARIO'),c.avisoCriar);
 r.get('/avisos',autenticar,c.avisoListar);
 r.post('/usuario-avisos',autenticar,autorizar('ADMIN','GERENTE','FUNCIONARIO'),c.usuarioAvisoVincular);
 return r;
}
