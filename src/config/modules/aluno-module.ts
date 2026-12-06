import { CreateAluno } from '../../aplicacao/usecase/aluno/CreateAluno';
import { FindAluno } from '../../aplicacao/usecase/aluno/FindAluno';
import { ListAluno } from '../../aplicacao/usecase/aluno/ListAluno';
import { UpdateAluno } from '../../aplicacao/usecase/aluno/UpdateAluno';

import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { AlunoRepositorioMysql } from '../../infra/bd/mysql/AlunoRepositorioMysql';
import { UsuarioRepositorioMysql } from '../../infra/bd/mysql/UsuarioRepositorioMysql';

import { AlunoControle } from '../../infra/web/express/controle/AlunoControle';

export function criarAlunoModule(): AlunoControle {

  const conexao = new MysqlConexao();

  const alunoRepositorio = new AlunoRepositorioMysql(conexao.pool);
  const usuarioRepositorio = new UsuarioRepositorioMysql(conexao.pool);

  const criarAluno = new CreateAluno(
    alunoRepositorio,
    usuarioRepositorio
  );

  const buscarAluno = new FindAluno(alunoRepositorio);
  const listarAlunos = new ListAluno(alunoRepositorio);
  const atualizarAluno = new UpdateAluno(alunoRepositorio);

  const controle = new AlunoControle(
    criarAluno,
    buscarAluno,
    listarAlunos,
    atualizarAluno
  );

  return controle;
}