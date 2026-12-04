import { CreatePlano } from '../../aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../../aplicacao/usecase/plano/ListPlano';
import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { PlanoRepositorioMysql } from '../../infra/bd/mysql/PlanoRepositorioMysql';
import { PlanoControle } from '../../infra/web/express/controle/PlanoControle';

export function criarPlanoModule(): PlanoControle {
  const conexao = new MysqlConexao();
  const repositorio = new PlanoRepositorioMysql(conexao.pool);
  const criarPlano = new CreatePlano(repositorio);
  const listarPlanos = new ListPlano(repositorio);

  return new PlanoControle(criarPlano, listarPlanos);
}
