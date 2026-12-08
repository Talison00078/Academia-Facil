import { CreatePagamento } from '../../aplicacao/usecase/pagamento/CreatePagamento';
import { FindPagamento } from '../../aplicacao/usecase/pagamento/FindPagamento';
import { ListPagamento } from '../../aplicacao/usecase/pagamento/ListPagamento';

import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';

import { PagamentoRepositorioMysql } from '../../infra/bd/mysql/PagamentoRepositorioMysql';
import { MensalidadeRepositorioMysql } from '../../infra/bd/mysql/MensalidadeRepositorioMysql';
import { MatriculaRepositorioMysql } from '../../infra/bd/mysql/MatriculaRepositorioMysql';

import { PagamentoControle } from '../../infra/web/express/controle/PagamentoControle';

export function criarPagamentoModule() {

  const conexao = new MysqlConexao();

  const pagamentoRepositorio =
    new PagamentoRepositorioMysql(conexao.pool);

  const mensalidadeRepositorio =
    new MensalidadeRepositorioMysql(conexao.pool);

  const matriculaRepositorio =
    new MatriculaRepositorioMysql(conexao.pool);

  const criarPagamento = new CreatePagamento(
    pagamentoRepositorio,
    mensalidadeRepositorio,
    matriculaRepositorio
  );

  const buscarPagamento = new FindPagamento(
    pagamentoRepositorio
  );

  const listarPagamentos = new ListPagamento(
    pagamentoRepositorio
  );

  const controle = new PagamentoControle(
    criarPagamento,
    buscarPagamento,
    listarPagamentos
  );

  return controle;
}