import { CreateMatricula } from '../../aplicacao/usecase/matricula/CreateMatricula';
import { FindMatricula } from '../../aplicacao/usecase/matricula/FindMatricula';
import { ListMatricula } from '../../aplicacao/usecase/matricula/ListMatricula';
import { CancelarMatricula } from '../../aplicacao/usecase/matricula/CancelarMatricula';
import { VerificarMatriculasVencidas } from '../../aplicacao/usecase/matricula/VerificarMatriculasVencidas';

import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { MatriculaRepositorioMysql } from '../../infra/bd/mysql/MatriculaRepositorioMysql';
import { AlunoRepositorioMysql } from '../../infra/bd/mysql/AlunoRepositorioMysql';
import { PlanoRepositorioMysql } from '../../infra/bd/mysql/PlanoRepositorioMysql';

import { MatriculaControle } from '../../infra/web/express/controle/MatriculaControle';
import { MatriculaScheduler } from '../../infra/agendamento/MatriculaScheduler';

export function criarMatriculaModule() {

  // Conexão
  const conexao = new MysqlConexao();

  // Repositórios
  const matriculaRepositorio =
    new MatriculaRepositorioMysql(conexao.pool);

  const alunoRepositorio =
    new AlunoRepositorioMysql(conexao.pool);

  const planoRepositorio =
    new PlanoRepositorioMysql(conexao.pool);

  // Casos de uso
  const criarMatricula = new CreateMatricula(
    matriculaRepositorio,
    alunoRepositorio,
    planoRepositorio
  );

  const buscarMatricula =
    new FindMatricula(matriculaRepositorio);

  const listarMatriculas =
    new ListMatricula(matriculaRepositorio);

  const cancelarMatricula =
    new CancelarMatricula(matriculaRepositorio);

  const verificarMatriculas =
    new VerificarMatriculasVencidas(matriculaRepositorio);

  // Adaptador de entrada HTTP
  const controle = new MatriculaControle(
    criarMatricula,
    buscarMatricula,
    listarMatriculas,
    cancelarMatricula
  );

  // Adaptador de entrada por agendamento
  const scheduler = new MatriculaScheduler(
    verificarMatriculas
  );

  return {
    controle,
    scheduler
  };
}