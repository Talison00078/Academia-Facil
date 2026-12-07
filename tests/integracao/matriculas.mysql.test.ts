import 'dotenv/config';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { MysqlConexao } from '../../src/infra/bd/mysql/MysqlConexao';
import { MatriculaRepositorioMysql } from '../../src/infra/bd/mysql/MatriculaRepositorioMysql';
import { Matricula } from '../../src/dominio/entidades/Matricula';

test('Deve desfazer a atualização quando a nova matrícula falhar', async () => {

  const conexao = new MysqlConexao();
  const repositorio = new MatriculaRepositorioMysql(conexao.pool);

  const idUsuario = randomUUID();
  const idAluno = randomUUID();
  const idPlano = randomUUID();

  const antiga = Matricula.create({
  alunoId: idAluno,
  planoId: idPlano,
  dataMatricula: new Date('2020-01-01'),
  dataVencimento: new Date('2020-02-01'),
  valorContratado: 100
});

const nova = Matricula.create({
  alunoId: idAluno,
  planoId: randomUUID(),
  dataMatricula: new Date('2020-03-01'),
  dataVencimento: new Date('2020-04-01'),
  valorContratado: 100
});

  try {

    // Preparar dados exclusivos do teste
    await conexao.pool.execute(
      `INSERT INTO USUARIO
       (id_usuario, nome, email, senha_hash, telefone, perfil)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        idUsuario,
        'Teste Rollback',
        `${idUsuario}@teste.invalid`,
        'hash-ficticio',
        '85999999999',
        'ALUNO'
      ]
    );

    await conexao.pool.execute(
      `INSERT INTO ALUNO
       (id_aluno, id_usuario, cpf, data_nascimento)
       VALUES (?, ?, ?, ?)`,
      [idAluno, idUsuario, '11144477735', '2000-01-01']
    );

    await conexao.pool.execute(
      `INSERT INTO PLANO
       (id_plano, nome, valor, duracao_meses, ativo)
       VALUES (?, ?, ?, ?, ?)`,
      [idPlano, 'Plano Teste Rollback', 100, 1, true]
    );

    await repositorio.salvar(antiga);

    antiga.marcarVencida();

    // Provocar falha de chave estrangeira
    await assert.rejects(
      () => repositorio.salvarSubstituindoVencida(nova, antiga),
      { code: 'ER_NO_REFERENCED_ROW_2' }
    );

    // Verificar se o rollback restaurou o estado
    const matriculaAntiga =
      await repositorio.buscarPorId(antiga.id);

    assert.equal(matriculaAntiga?.status, 'ATIVA');

    // Verificar se a nova matrícula não foi persistida
    const matriculaNova =
      await repositorio.buscarPorId(nova.id);

    assert.equal(matriculaNova, null);

  } finally {

    // Remover exclusivamente os dados do teste
    try {
      await conexao.pool.execute(
        'DELETE FROM MATRICULA WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM ALUNO WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM PLANO WHERE id_plano = ?',
        [idPlano]
      );

      await conexao.pool.execute(
        'DELETE FROM USUARIO WHERE id_usuario = ?',
        [idUsuario]
      );
    } finally {
      await conexao.pool.end();
    }
  }
});

test('Deve impedir duas matrículas ativas simultâneas', async () => {

  const conexao = new MysqlConexao();
  const repositorio = new MatriculaRepositorioMysql(conexao.pool);

  const idUsuario = randomUUID();
  const idAluno = randomUUID();
  const idPlano = randomUUID();

  try {
    await conexao.pool.execute(
      `INSERT INTO USUARIO
       (id_usuario, nome, email, senha_hash, telefone, perfil)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        idUsuario,
        'Teste Concorrencia',
        `${idUsuario}@teste.invalid`,
        'hash-ficticio',
        '85999999999',
        'ALUNO'
      ]
    );

    await conexao.pool.execute(
      `INSERT INTO ALUNO
       (id_aluno, id_usuario, cpf, data_nascimento)
       VALUES (?, ?, ?, ?)`,
      [idAluno, idUsuario, '11144477735', '2000-01-01']
    );

    await conexao.pool.execute(
      `INSERT INTO PLANO
       (id_plano, nome, valor, duracao_meses, ativo)
       VALUES (?, ?, ?, ?, ?)`,
      [idPlano, 'Plano Teste Concorrencia', 100, 1, true]
    );

   const dados = {
    alunoId: idAluno,
    planoId: idPlano,
    dataMatricula: new Date('2026-12-07'),
    dataVencimento: new Date('2027-01-07'),
    valorContratado: 100
    };

    const primeira = Matricula.create(dados);
    const segunda = Matricula.create(dados);

    // Executar as duas operações concorrentemente
    const resultados = await Promise.allSettled([
      repositorio.salvarSubstituindoVencida(primeira, null),
      repositorio.salvarSubstituindoVencida(segunda, null)
    ]);

    const sucessos = resultados.filter(
      resultado => resultado.status === 'fulfilled'
    );

    const falhas = resultados.filter(
      resultado => resultado.status === 'rejected'
    );

    assert.equal(sucessos.length, 1);
    assert.equal(falhas.length, 1);

    const falha = falhas[0];

    if (falha.status === 'rejected') {
      assert.equal(
        falha.reason.message,
        'O aluno já possui uma matrícula ativa.'
      );
    }

    const matriculas = await repositorio.listarPorAluno(idAluno);

    assert.equal(matriculas.length, 1);
    assert.equal(matriculas[0].status, 'ATIVA');

  } finally {
    try {
      await conexao.pool.execute(
        'DELETE FROM MATRICULA WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM ALUNO WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM PLANO WHERE id_plano = ?',
        [idPlano]
      );

      await conexao.pool.execute(
        'DELETE FROM USUARIO WHERE id_usuario = ?',
        [idUsuario]
      );
    } finally {
      await conexao.pool.end();
    }
  }
});
test('Deve preservar o valor contratado após reajuste do plano', async () => {

  const conexao = new MysqlConexao();
  const repositorio = new MatriculaRepositorioMysql(conexao.pool);

  const idUsuario = randomUUID();
  const idAluno = randomUUID();
  const idPlano = randomUUID();

  try {

    await conexao.pool.execute(
      `INSERT INTO USUARIO
       (id_usuario, nome, email, senha_hash, telefone, perfil)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        idUsuario,
        'Teste Valor Contratado',
        `${idUsuario}@teste.invalid`,
        'hash-ficticio',
        '85999999999',
        'ALUNO'
      ]
    );

    await conexao.pool.execute(
      `INSERT INTO ALUNO
       (id_aluno, id_usuario, cpf, data_nascimento)
       VALUES (?, ?, ?, ?)`,
      [idAluno, idUsuario, '11144477735', '2000-01-01']
    );

    await conexao.pool.execute(
      `INSERT INTO PLANO
       (id_plano, nome, valor, duracao_meses, ativo)
       VALUES (?, ?, ?, ?, ?)`,
      [idPlano, 'Plano Teste Reajuste', 80, 12, true]
    );

    const antiga = Matricula.create({
      alunoId: idAluno,
      planoId: idPlano,
      dataMatricula: new Date('2026-01-01'),
      dataVencimento: new Date('2027-01-01'),
      valorContratado: 80
    });

    await repositorio.salvar(antiga);

    // Reajustar o preço do plano
    await conexao.pool.execute(
      `UPDATE PLANO
       SET valor = ?
       WHERE id_plano = ?`,
      [100, idPlano]
    );

    // Verificar se o preço contratado permanece intacto
    const antes = await repositorio.buscarPorId(antiga.id);

    assert.equal(antes?.valorContratado, 80);
    assert.equal(antes?.status, 'ATIVA');

    // Cancelar a matrícula anterior
    antiga.cancelar();

    await repositorio.atualizar(antiga);

    // Criar matrícula com o novo preço
    const nova = Matricula.create({
      alunoId: idAluno,
      planoId: idPlano,
      dataMatricula: new Date('2026-12-07'),
      dataVencimento: new Date('2027-12-07'),
      valorContratado: 100
    });

    await repositorio.salvarSubstituindoVencida(nova, null);

    const matriculaAntiga =
      await repositorio.buscarPorId(antiga.id);

    const matriculaNova =
      await repositorio.buscarPorId(nova.id);

    assert.equal(matriculaAntiga?.valorContratado, 80);
    assert.equal(matriculaAntiga?.status, 'CANCELADA');

    assert.equal(matriculaNova?.valorContratado, 100);
    assert.equal(matriculaNova?.status, 'ATIVA');

    assert.equal(
      (await repositorio.listarPorAluno(idAluno)).length,
      2
    );

  } finally {

    try {

      await conexao.pool.execute(
        'DELETE FROM MATRICULA WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM ALUNO WHERE id_aluno = ?',
        [idAluno]
      );

      await conexao.pool.execute(
        'DELETE FROM PLANO WHERE id_plano = ?',
        [idPlano]
      );

      await conexao.pool.execute(
        'DELETE FROM USUARIO WHERE id_usuario = ?',
        [idUsuario]
      );

    } finally {

      await conexao.pool.end();

    }
  }
});