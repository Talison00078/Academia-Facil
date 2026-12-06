import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Aluno } from '../src/dominio/entidades/Aluno';
import { Usuario } from '../src/dominio/entidades/Usuario';

import type { AlunoRepositorio } from '../src/dominio/repositorios/AlunoRepositorio';
import type { UsuarioRepositorio } from '../src/dominio/repositorios/UsuarioRepositorio';

import { CreateAluno } from '../src/aplicacao/usecase/aluno/CreateAluno';
import { FindAluno } from '../src/aplicacao/usecase/aluno/FindAluno';
import { ListAluno } from '../src/aplicacao/usecase/aluno/ListAluno';
import { UpdateAluno } from '../src/aplicacao/usecase/aluno/UpdateAluno';

class AlunoRepositorioMemoria implements AlunoRepositorio {

  private dados = new Map<
    string,
    ReturnType<Aluno['toPersistence']>
  >();

  async salvar(aluno: Aluno): Promise<void> {
    this.dados.set(aluno.id, aluno.toPersistence());
  }

  async buscarPorId(id: string): Promise<Aluno | null> {
    const dados = this.dados.get(id);
    return dados ? Aluno.fromPersistence(dados) : null;
  }

  async buscarPorUsuario(id: string): Promise<Aluno | null> {
    const alunos = await this.listar();

    return alunos.find(aluno => aluno.usuarioId === id) ?? null;
  }

  async buscarPorCpf(cpf: string): Promise<Aluno | null> {
    const alunos = await this.listar();

    return alunos.find(aluno => aluno.cpf === cpf) ?? null;
  }

  async listar(): Promise<Aluno[]> {
    return Array.from(this.dados.values()).map(
      dados => Aluno.fromPersistence(dados)
    );
  }

  async atualizar(aluno: Aluno): Promise<void> {
    await this.salvar(aluno);
  }
}

class UsuarioRepositorioMemoria implements UsuarioRepositorio {

  private dados = new Map<
    string,
    ReturnType<Usuario['toPersistence']>
  >();

  async salvar(usuario: Usuario): Promise<void> {
    this.dados.set(usuario.id, usuario.toPersistence());
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const dados = this.dados.get(id);

    return dados ? Usuario.fromPersistence(dados) : null;
  }

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const usuarios = await this.listar();

    return usuarios.find(usuario => usuario.email === email) ?? null;
  }

  async listar(): Promise<Usuario[]> {
    return Array.from(this.dados.values()).map(
      dados => Usuario.fromPersistence(dados)
    );
  }

  async atualizar(usuario: Usuario): Promise<void> {
    await this.salvar(usuario);
  }
}

async function preparar() {

  const alunoRepositorio = new AlunoRepositorioMemoria();
  const usuarioRepositorio = new UsuarioRepositorioMemoria();

  const usuario = Usuario.create({
    nome: 'Aluno Teste',
    email: 'aluno@teste.com',
    senhaHash: 'hash-teste',
    telefone: '88999999999',
    perfil: 'ALUNO'
  });

  await usuarioRepositorio.salvar(usuario);

  const criar = new CreateAluno(
    alunoRepositorio,
    usuarioRepositorio
  );

  const buscar = new FindAluno(alunoRepositorio);
  const listar = new ListAluno(alunoRepositorio);
  const atualizar = new UpdateAluno(alunoRepositorio);

  const input = {
    idUsuario: usuario.id,
    cpf: '52998224725',
    dataNascimento: '2006-05-20'
  };

  return {
    criar,
    buscar,
    listar,
    atualizar,
    input,
    usuario,
    usuarioRepositorio
  };
}

test('Deve cadastrar um aluno', async () => {
  const { criar, buscar, input } = await preparar();

  const resultado = await criar.execute(input);

  assert.ok(resultado.id);

  const aluno = await buscar.execute({
    id: resultado.id
  });

  assert.equal(aluno?.cpf, input.cpf);
  assert.equal(aluno?.idUsuario, input.idUsuario);
});

test('Deve impedir CPF inválido', async () => {
  const { criar, input } = await preparar();

  await assert.rejects(
    criar.execute({
      ...input,
      cpf: '11111111111'
    }),
    /CPF inválido/
  );
});

test('Deve impedir data futura', async () => {
  const { criar, input } = await preparar();

  await assert.rejects(
    criar.execute({
      ...input,
      dataNascimento: '2999-01-01'
    }),
    /futura/
  );
});

test('Deve impedir usuário inexistente', async () => {
  const { criar, input } = await preparar();

  await assert.rejects(
    criar.execute({
      ...input,
      idUsuario: 'usuario-inexistente'
    }),
    /Usuário não encontrado/
  );
});

test('Deve impedir perfil incompatível', async () => {
  const {
    criar,
    input,
    usuario,
    usuarioRepositorio
  } = await preparar();

  usuario.alterarPerfil('ADMIN');

  await usuarioRepositorio.atualizar(usuario);

  await assert.rejects(
    criar.execute(input),
    /perfil ALUNO/
  );
});

test('Deve impedir cadastro duplicado de aluno', async () => {
  const { criar, input } = await preparar();

  await criar.execute(input);

  await assert.rejects(
    criar.execute(input),
    /já possui cadastro/
  );
});

test('Deve impedir CPF duplicado', async () => {
  const {
    criar,
    input,
    usuarioRepositorio
  } = await preparar();

  await criar.execute(input);

  const outroUsuario = Usuario.create({
    nome: 'Outro Aluno',
    email: 'outro@teste.com',
    senhaHash: 'hash-teste',
    telefone: '88988888888',
    perfil: 'ALUNO'
  });

  await usuarioRepositorio.salvar(outroUsuario);

  await assert.rejects(
    criar.execute({
      ...input,
      idUsuario: outroUsuario.id
    }),
    /CPF já cadastrado/
  );
});

test('Deve listar alunos', async () => {
  const { criar, listar, input } = await preparar();

  await criar.execute(input);

  const alunos = await listar.execute();

  assert.equal(alunos.length, 1);
  assert.equal(alunos[0]?.cpf, input.cpf);
});

test('Deve retornar null para aluno inexistente', async () => {
  const { buscar } = await preparar();

  const resultado = await buscar.execute({
    id: 'inexistente'
  });

  assert.equal(resultado, null);
});

test('Deve atualizar um aluno', async () => {
  const { criar, atualizar, buscar, input } = await preparar();

  const aluno = await criar.execute(input);

  await atualizar.execute({
    id: aluno.id,
    cpf: input.cpf,
    dataNascimento: '2005-08-15'
  });

  const resultado = await buscar.execute({
    id: aluno.id
  });

  assert.equal(resultado?.dataNascimento, '2005-08-15');
});

test('Deve retornar null ao atualizar aluno inexistente', async () => {
  const { atualizar, input } = await preparar();

  const resultado = await atualizar.execute({
    id: 'inexistente',
    cpf: input.cpf,
    dataNascimento: input.dataNascimento
  });

  assert.equal(resultado, null);
});

test('Deve preservar o encapsulamento da data', () => {
  const aluno = Aluno.create({
    usuarioId: 'usuario-teste',
    cpf: '52998224725',
    dataNascimento: new Date('2006-05-20T00:00:00Z')
  });

  const data = aluno.dataNascimento;

  data.setUTCFullYear(2010);

  assert.equal(
    aluno.dataNascimento.getUTCFullYear(),
    2006
  );
});