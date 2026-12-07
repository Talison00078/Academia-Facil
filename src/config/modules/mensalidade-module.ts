import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { MensalidadeRepositorioMysql } from '../../infra/bd/mysql/MensalidadeRepositorioMysql';

import { FindMensalidade } from '../../aplicacao/usecase/mensalidade/FindMensalidade';
import { ListMensalidade } from '../../aplicacao/usecase/mensalidade/ListMensalidade';
import { VerificarMensalidadesVencidas } from '../../aplicacao/usecase/mensalidade/VerificarMensalidadesVencidas';

import { MensalidadeControle } from '../../infra/web/express/controle/MensalidadeControle';
import { MensalidadeScheduler } from '../../infra/agendamento/MensalidadeScheduler';

export function criarMensalidadeModule() {

  // Conexão
  const conexao = new MysqlConexao();

  // Repositório
  const mensalidadeRepositorio =
    new MensalidadeRepositorioMysql(conexao.pool);

  // Casos de uso
  const buscarMensalidade =
    new FindMensalidade(mensalidadeRepositorio);

  const listarMensalidades =
    new ListMensalidade(mensalidadeRepositorio);

  const verificarMensalidades =
    new VerificarMensalidadesVencidas(mensalidadeRepositorio);

  // Adaptador de entrada HTTP
  const controle = new MensalidadeControle(
    buscarMensalidade,
    listarMensalidades
  );

  // Adaptador de entrada por agendamento
  const scheduler = new MensalidadeScheduler(
    verificarMensalidades
  );

  return {
    controle,
    scheduler
  };
}