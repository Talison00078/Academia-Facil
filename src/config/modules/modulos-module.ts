import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { UsuarioRepositorioMysql } from '../../infra/bd/mysql/UsuarioRepositorioMysql';
import { MatriculaRepositorioMysql } from '../../infra/bd/mysql/MatriculaRepositorioMysql';
import { MensalidadeRepositorioMysql } from '../../infra/bd/mysql/MensalidadeRepositorioMysql';
import {
 ProfissionalRepositorioMysql, FichaTreinoRepositorioMysql, ItemTreinoRepositorioMysql,
 AgendamentoRepositorioMysql, ReservaRepositorioMysql, FrequenciaRepositorioMysql,
 AvisoRepositorioMysql, UsuarioAvisoRepositorioMysql
} from '../../infra/bd/mysql/ModulosRepositorioMysql';
import { CreateProfissional,FindProfissional,ListProfissional,UpdateProfissional } from '../../aplicacao/usecase/profissional/ProfissionalUseCases';
import { CreateFrequencia } from '../../aplicacao/usecase/frequencia/CreateFrequencia';
import {
 CreateFichaTreino,ListFichaTreino,AtivarFichaTreino,CreateItemTreino,ListItemTreino,
 CreateAgendamento,ListAgendamento,CancelarAgendamento,CreateReserva,CancelarReserva,
 CreateAviso,ListAviso,VincularUsuarioAviso,ListFrequencia
} from '../../aplicacao/usecase/modulos/ModulosUseCases';
import { ModulosControle } from '../../infra/web/express/controle/ModulosControle';

export function criarModulosModule():ModulosControle{
 const conexao=new MysqlConexao(); const pool=conexao.pool;
 const usuario=new UsuarioRepositorioMysql(pool);
 const profissionalRepo=new ProfissionalRepositorioMysql(pool);
 const fichaRepo=new FichaTreinoRepositorioMysql(pool);
 const itemRepo=new ItemTreinoRepositorioMysql(pool);
 const agendamentoRepo=new AgendamentoRepositorioMysql(pool);
 const reservaRepo=new ReservaRepositorioMysql(pool);
 const frequenciaRepo=new FrequenciaRepositorioMysql(pool);
 const avisoRepo=new AvisoRepositorioMysql(pool);
 const usuarioAvisoRepo=new UsuarioAvisoRepositorioMysql(pool);
 const matriculaRepo=new MatriculaRepositorioMysql(pool);
 const mensalidadeRepo=new MensalidadeRepositorioMysql(pool);

 return new ModulosControle(
  new CreateProfissional(profissionalRepo,usuario),
  new FindProfissional(profissionalRepo),
  new ListProfissional(profissionalRepo),
  new UpdateProfissional(profissionalRepo),
  new CreateFichaTreino(fichaRepo),
  new ListFichaTreino(fichaRepo),
  new AtivarFichaTreino(fichaRepo),
  new CreateItemTreino(itemRepo),
  new ListItemTreino(itemRepo),
  new CreateAgendamento(agendamentoRepo),
  new ListAgendamento(agendamentoRepo),
  new CancelarAgendamento(agendamentoRepo),
  new CreateReserva(reservaRepo,agendamentoRepo),
  new CancelarReserva(reservaRepo,agendamentoRepo),
  new CreateFrequencia(frequenciaRepo,reservaRepo,matriculaRepo,mensalidadeRepo),
  new ListFrequencia(frequenciaRepo),
  new CreateAviso(avisoRepo),
  new ListAviso(avisoRepo),
  new VincularUsuarioAviso(usuarioAvisoRepo)
 );
}
