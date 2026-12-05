import { CreateUsuario } from
  '../../aplicacao/usecase/usuario/CreateUsuario';

import { FindUsuario } from
  '../../aplicacao/usecase/usuario/FindUsuario';

import { ListUsuario } from
  '../../aplicacao/usecase/usuario/ListUsuario';

import { UpdateUsuario } from
  '../../aplicacao/usecase/usuario/UpdateUsuario';

import { AlterarSenha } from
  '../../aplicacao/usecase/usuario/AlterarSenha';

import { LoginUsuario } from
  '../../aplicacao/usecase/usuario/LoginUsuario';

import { MysqlConexao } from
  '../../infra/bd/mysql/MysqlConexao';

import { UsuarioRepositorioMysql } from
  '../../infra/bd/mysql/UsuarioRepositorioMysql';

import { BcryptSenhaHasher } from
  '../../infra/seguranca/BcryptSenhaHasher';

import { JwtTokenGerador } from
  '../../infra/seguranca/JwtTokenGerador';

import { UsuarioControle } from
  '../../infra/web/express/controle/UsuarioControle';

export function criarUsuarioModule(secret: string) {

  // Conexão com o banco de dados
  const conexao = new MysqlConexao();

  // Adaptadores de saída
  const repositorio =
    new UsuarioRepositorioMysql(conexao.pool);

  const senhaHasher = new BcryptSenhaHasher();

  const tokenGerador = new JwtTokenGerador(secret);

  // Casos de uso
  const criarUsuario = new CreateUsuario(
    repositorio,
    senhaHasher
  );

  const buscarUsuario = new FindUsuario(
    repositorio
  );

  const listarUsuarios = new ListUsuario(
    repositorio
  );

  const atualizarUsuario = new UpdateUsuario(
    repositorio
  );

  const alterarSenha = new AlterarSenha(
    repositorio,
    senhaHasher
  );

  const loginUsuario = new LoginUsuario(
    repositorio,
    senhaHasher,
    tokenGerador
  );

  // Adaptador de entrada
  const controle = new UsuarioControle(
    criarUsuario,
    buscarUsuario,
    listarUsuarios,
    atualizarUsuario,
    alterarSenha,
    loginUsuario
  );

  // Dependências disponibilizadas pelo módulo
  return {
    controle,
    buscarUsuario
  };
}