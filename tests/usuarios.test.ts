import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Usuario } from '../src/dominio/entidades/Usuario';

import type { UsuarioRepositorio } from
  '../src/dominio/repositorios/UsuarioRepositorio';

import { ErroValidacao } from
  '../src/dominio/shared/validacoes';

import { CreateUsuario } from
  '../src/aplicacao/usecase/usuario/CreateUsuario';

import { FindUsuario } from
  '../src/aplicacao/usecase/usuario/FindUsuario';

import { ListUsuario } from
  '../src/aplicacao/usecase/usuario/ListUsuario';

import { UpdateUsuario } from
  '../src/aplicacao/usecase/usuario/UpdateUsuario';

import { AlterarSenha } from
  '../src/aplicacao/usecase/usuario/AlterarSenha';

import { LoginUsuario } from
  '../src/aplicacao/usecase/usuario/LoginUsuario';

import { BcryptSenhaHasher } from
  '../src/infra/seguranca/BcryptSenhaHasher';

import { JwtTokenGerador } from
  '../src/infra/seguranca/JwtTokenGerador';

import { JwtTokenVerificador } from
  '../src/infra/seguranca/JwtTokenVerificador';

import { randomBytes } from 'node:crypto';

// Repositório em memória utilizado nos testes
class UsuarioRepositorioMemoria
  implements UsuarioRepositorio {

  private readonly usuarios = new Map<
    string,
    ReturnType<Usuario['toPersistence']>
  >();

  async salvar(usuario: Usuario): Promise<void> {
    this.usuarios.set(
      usuario.id,
      usuario.toPersistence()
    );
  }

  async buscarPorId(id: string): Promise<Usuario | null> {

    const dados = this.usuarios.get(id);

    return dados
      ? Usuario.fromPersistence(dados)
      : null;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {

    for (const dados of this.usuarios.values()) {

      if (dados.email === email) {
        return Usuario.fromPersistence(dados);
      }
    }

    return null;
  }

  async listar(): Promise<Usuario[]> {

    return [...this.usuarios.values()].map(
      dados => Usuario.fromPersistence(dados)
    );
  }

  async atualizar(usuario: Usuario): Promise<void> {

    if (this.usuarios.has(usuario.id)) {
      this.usuarios.set(
        usuario.id,
        usuario.toPersistence()
      );
    }
  }
}

// Configuração independente para cada teste
function criarAmbiente() {

  const repositorio = new UsuarioRepositorioMemoria();

  const senhaHasher = new BcryptSenhaHasher();

  const secret = randomBytes(32).toString('hex');

  const tokenGerador = new JwtTokenGerador(secret);

  const tokenVerificador = new JwtTokenVerificador(secret);

  return {
    repositorio,
    senhaHasher,
    tokenGerador,
    tokenVerificador
  };
}

const dadosUsuario = {
  nome: 'Carlos Silva',
  email: 'carlos@teste.com',
  senha: 'Teste@123',
  telefone: '88999999999'
};

// TESTE 1
test('cadastra usuario com UUID e perfil ALUNO', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const resultado = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const usuario = await repositorio.buscarPorId(
    resultado.id
  );

  assert.ok(usuario);

  assert.match(
    usuario.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  );

  assert.equal(usuario.nome, 'Carlos Silva');
  assert.equal(usuario.perfil, 'ALUNO');
});

// TESTE 2
test('armazena a senha utilizando hash', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const resultado = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const usuario = await repositorio.buscarPorId(
    resultado.id
  );

  assert.ok(usuario);

  assert.notEqual(
    usuario.senhaHash,
    dadosUsuario.senha
  );

  assert.equal(
    await senhaHasher.comparar(
      dadosUsuario.senha,
      usuario.senhaHash
    ),
    true
  );
});

// TESTE 3
test('rejeita email duplicado', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const criarUsuario = new CreateUsuario(
    repositorio,
    senhaHasher
  );

  await criarUsuario.execute(dadosUsuario);

  await assert.rejects(
    criarUsuario.execute(dadosUsuario),
    ErroValidacao
  );

  assert.equal(
    (await repositorio.listar()).length,
    1
  );
});

// TESTE 4
test('rejeita senha menor que oito caracteres', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  await assert.rejects(
    new CreateUsuario(
      repositorio,
      senhaHasher
    ).execute({
      ...dadosUsuario,
      senha: '123'
    }),
    ErroValidacao
  );

  assert.equal(
    (await repositorio.listar()).length,
    0
  );
});

// TESTE 5
test('busca usuario sem expor o hash da senha', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const resultado = await new FindUsuario(
    repositorio
  ).execute({ id });

  assert.deepEqual(resultado, {
    id,
    nome: dadosUsuario.nome,
    email: dadosUsuario.email,
    telefone: dadosUsuario.telefone,
    perfil: 'ALUNO'
  });
});

// TESTE 6
test('retorna null para usuario inexistente', async () => {

  const { repositorio } = criarAmbiente();

  const resultado = await new FindUsuario(
    repositorio
  ).execute({
    id: globalThis.crypto.randomUUID()
  });

  assert.equal(resultado, null);
});

// TESTE 7
test('lista usuarios sem expor senhas', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const resultado = await new ListUsuario(
    repositorio
  ).execute();

  assert.deepEqual(resultado, [
    {
      id,
      nome: dadosUsuario.nome,
      email: dadosUsuario.email,
      telefone: dadosUsuario.telefone,
      perfil: 'ALUNO'
    }
  ]);
});

// TESTE 8
test('atualiza os dados do usuario', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const resultado = await new UpdateUsuario(
    repositorio
  ).execute({
    id,
    nome: 'Carlos Silva Junior',
    email: 'carlosjunior@teste.com',
    telefone: '88988888888'
  });

  assert.equal(
    resultado?.nome,
    'Carlos Silva Junior'
  );

  const salvo = await repositorio.buscarPorId(id);

  assert.equal(
    salvo?.email,
    'carlosjunior@teste.com'
  );

  assert.equal(salvo?.perfil, 'ALUNO');
});

// TESTE 9
test('altera a senha corretamente', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  await new AlterarSenha(
    repositorio,
    senhaHasher
  ).execute({
    id,
    senhaAtual: dadosUsuario.senha,
    novaSenha: 'Academia@2026'
  });

  const usuario = await repositorio.buscarPorId(id);

  assert.ok(usuario);

  assert.equal(
    await senhaHasher.comparar(
      'Academia@2026',
      usuario.senhaHash
    ),
    true
  );

  assert.equal(
    await senhaHasher.comparar(
      dadosUsuario.senha,
      usuario.senhaHash
    ),
    false
  );
});

// TESTE 10
test('rejeita alteracao com senha atual incorreta', async () => {

  const { repositorio, senhaHasher } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  await assert.rejects(
    new AlterarSenha(
      repositorio,
      senhaHasher
    ).execute({
      id,
      senhaAtual: 'SenhaErrada',
      novaSenha: 'Academia@2026'
    }),
    ErroValidacao
  );
});

// TESTE 11
test('realiza login e gera token valido', async () => {

  const {
    repositorio,
    senhaHasher,
    tokenGerador,
    tokenVerificador
  } = criarAmbiente();

  const { id } = await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const resultado = await new LoginUsuario(
    repositorio,
    senhaHasher,
    tokenGerador
  ).execute({
    email: dadosUsuario.email,
    senha: dadosUsuario.senha
  });

  assert.ok(resultado);

  const payload = tokenVerificador.verificar(
    resultado.token
  );

  assert.deepEqual(payload, {
    id,
    perfil: 'ALUNO'
  });
});

// TESTE 12
test('rejeita login com senha incorreta', async () => {

  const {
    repositorio,
    senhaHasher,
    tokenGerador
  } = criarAmbiente();

  await new CreateUsuario(
    repositorio,
    senhaHasher
  ).execute(dadosUsuario);

  const resultado = await new LoginUsuario(
    repositorio,
    senhaHasher,
    tokenGerador
  ).execute({
    email: dadosUsuario.email,
    senha: 'SenhaErrada'
  });

  assert.equal(resultado, null);
});

// TESTE 13
test('rejeita token invalido', () => {

  const { tokenVerificador } = criarAmbiente();

  assert.equal(
    tokenVerificador.verificar('token-invalido'),
    null
  );
});

// TESTE 14
test('rejeita senha superior a 72 bytes', async () => {

  const { senhaHasher } = criarAmbiente();

  await assert.rejects(
    senhaHasher.gerarHash('a'.repeat(73)),
    ErroValidacao
  );
});