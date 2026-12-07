import 'dotenv/config';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

import { MysqlConexao } from '../../src/infra/bd/mysql/MysqlConexao';
import { MatriculaRepositorioMysql } from '../../src/infra/bd/mysql/MatriculaRepositorioMysql';
import { MensalidadeRepositorioMysql } from '../../src/infra/bd/mysql/MensalidadeRepositorioMysql';

import { Matricula } from '../../src/dominio/entidades/Matricula';
import { Mensalidade } from '../../src/dominio/entidades/Mensalidade';

// Função auxiliar para criar a mensalidade inicial
function criarMensalidade(matricula: Matricula): Mensalidade {

  const data = matricula.dataMatricula;

  const competencia = new Date(
    Date.UTC(
      data.getUTCFullYear(),
      data.getUTCMonth(),
      1
    )
  );

  return Mensalidade.create({
    matriculaId: matricula.id,
    competencia,
    valor: matricula.valorContratado,
    dataVencimento: matricula.dataMatricula
  });
}

// Preparar dados exclusivos de cada teste
async function prepararDados(
  conexao: MysqlConexao,
  idUsuario: string,
  idAluno: string,
  idPlano: string
): Promise<void> {

  await conexao.pool.execute(
    `INSERT INTO USUARIO
     (id_usuario, nome, email, senha_hash, telefone, perfil)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      idUsuario,
      'Teste Integracao',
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
    [
      idAluno,
      idUsuario,
      '11144477735',
      '2000-01-01'
    ]
  );

  await conexao.pool.execute(
    `INSERT INTO PLANO
     (id_plano, nome, valor, duracao_meses, ativo)
     VALUES (?, ?, ?, ?, ?)`,
    [
      idPlano,
      'Plano Teste Integracao',
      100,
      1,
      true
    ]
  );
}

// Limpar os dados respeitando as chaves estrangeiras
async function limparDados(
  conexao: MysqlConexao,
  idUsuario: string,
  idAluno: string,
  idPlano: string
): Promise<void> {

  try {

    await conexao.pool.execute(
      `DELETE m FROM MENSALIDADE m
       INNER JOIN MATRICULA mt
         ON m.id_matricula = mt.id_matricula
       WHERE mt.id_aluno = ?`,
      [idAluno]
    );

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

// TESTE 1 - Rollback da matrícula anterior

test(
  'Deve desfazer a atualização quando a nova matrícula falhar',
  async () => {

    const conexao = new MysqlConexao();

    const repositorio =
      new MatriculaRepositorioMysql(conexao.pool);

    const mensalidadeRepositorio =
      new MensalidadeRepositorioMysql(conexao.pool);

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

    const mensalidadeAntiga = criarMensalidade(antiga);
    const mensalidadeNova = criarMensalidade(nova);

    try {

      await prepararDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
      );

      await repositorio.salvarSubstituindoVencida(
        antiga,
        null,
        mensalidadeAntiga
      );

      antiga.marcarVencida();

      // Provocar falha de chave estrangeira
      await assert.rejects(
        () => repositorio.salvarSubstituindoVencida(
          nova,
          antiga,
          mensalidadeNova
        ),
        { code: 'ER_NO_REFERENCED_ROW_2' }
      );

      const matriculaAntiga =
        await repositorio.buscarPorId(antiga.id);

      assert.equal(matriculaAntiga?.status, 'ATIVA');

      const matriculaNova =
        await repositorio.buscarPorId(nova.id);

      assert.equal(matriculaNova, null);

      const cobrancaNova =
        await mensalidadeRepositorio.buscarPorId(
          mensalidadeNova.id
        );

      assert.equal(cobrancaNova, null);

    } finally {

      await limparDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
      );

    }
  }
);

// TESTE 2 - Concorrência

test(
  'Deve impedir duas matrículas ativas simultâneas',
  async () => {

    const conexao = new MysqlConexao();

    const repositorio =
      new MatriculaRepositorioMysql(conexao.pool);

    const mensalidadeRepositorio =
      new MensalidadeRepositorioMysql(conexao.pool);

    const idUsuario = randomUUID();
    const idAluno = randomUUID();
    const idPlano = randomUUID();

    try {

      await prepararDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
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

      const primeiraMensalidade =
        criarMensalidade(primeira);

      const segundaMensalidade =
        criarMensalidade(segunda);

      const resultados = await Promise.allSettled([
        repositorio.salvarSubstituindoVencida(
          primeira,
          null,
          primeiraMensalidade
        ),

        repositorio.salvarSubstituindoVencida(
          segunda,
          null,
          segundaMensalidade
        )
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

      const matriculas =
        await repositorio.listarPorAluno(idAluno);

      assert.equal(matriculas.length, 1);
      assert.equal(matriculas[0].status, 'ATIVA');

      const mensalidadesPrimeira =
        await mensalidadeRepositorio.listarPorMatricula(
          primeira.id
        );

      const mensalidadesSegunda =
        await mensalidadeRepositorio.listarPorMatricula(
          segunda.id
        );

      // Apenas uma mensalidade deve existir
      assert.equal(
        mensalidadesPrimeira.length +
        mensalidadesSegunda.length,
        1
      );

      const mensalidades =
        await mensalidadeRepositorio.listarPorMatricula(
          matriculas[0].id
        );

      assert.equal(mensalidades.length, 1);
      assert.equal(mensalidades[0].status, 'PENDENTE');
      assert.equal(mensalidades[0].valor, 100);

    } finally {

      await limparDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
      );

    }
  }
);

// TESTE 3 - Atomicidade entre Matrícula e Mensalidade

test(
  'Deve desfazer a matrícula quando a mensalidade falhar',
  async () => {

    const conexao = new MysqlConexao();

    const repositorio =
      new MatriculaRepositorioMysql(conexao.pool);

    const mensalidadeRepositorio =
      new MensalidadeRepositorioMysql(conexao.pool);

    const idUsuario = randomUUID();
    const idAluno = randomUUID();
    const idPlano = randomUUID();

    try {

      await prepararDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
      );

      // Criar matrícula anterior
      const antiga = Matricula.create({
        alunoId: idAluno,
        planoId: idPlano,
        dataMatricula: new Date('2020-01-01'),
        dataVencimento: new Date('2020-02-01'),
        valorContratado: 100
      });

      const mensalidadeAntiga =
        criarMensalidade(antiga);

      await repositorio.salvarSubstituindoVencida(
        antiga,
        null,
        mensalidadeAntiga
      );

      antiga.marcarVencida();

      // Criar nova matrícula
      const nova = Matricula.create({
        alunoId: idAluno,
        planoId: idPlano,
        dataMatricula: new Date('2020-03-01'),
        dataVencimento: new Date('2020-04-01'),
        valorContratado: 100
      });

      const mensalidadeNova = criarMensalidade(nova);

      // Reutilizar propositalmente um ID existente
      const mensalidadeDuplicada =
        Mensalidade.fromPersistence({
          ...mensalidadeNova.toPersistence(),
          id: mensalidadeAntiga.id
        });

      // O INSERT da mensalidade deverá falhar
      await assert.rejects(
        () => repositorio.salvarSubstituindoVencida(
          nova,
          antiga,
          mensalidadeDuplicada
        ),
        { code: 'ER_DUP_ENTRY' }
      );

      // A matrícula anterior deve continuar ativa
      const antigaPersistida =
        await repositorio.buscarPorId(antiga.id);

      assert.equal(antigaPersistida?.status, 'ATIVA');

      // A nova matrícula deve ter sido desfeita
      const novaPersistida =
        await repositorio.buscarPorId(nova.id);

      assert.equal(novaPersistida, null);

      // Nenhuma mensalidade da nova matrícula deve existir
      const mensalidadesNovas =
        await mensalidadeRepositorio.listarPorMatricula(
          nova.id
        );

      assert.equal(mensalidadesNovas.length, 0);

      // A mensalidade anterior deve permanecer intacta
      const mensalidadePreservada =
        await mensalidadeRepositorio.buscarPorId(
          mensalidadeAntiga.id
        );

      assert.equal(
        mensalidadePreservada?.matriculaId,
        antiga.id
      );

      assert.equal(
        mensalidadePreservada?.status,
        'PENDENTE'
      );

      assert.equal(
        mensalidadePreservada?.valor,
        100
      );

    } finally {

      await limparDados(
        conexao,
        idUsuario,
        idAluno,
        idPlano
      );

    }
  }
);

// TESTES 4, 5 e 6 - Cancelamento conforme o status financeiro
for (const status of ['PENDENTE', 'VENCIDA', 'PAGA'] as const) {
  test(`Deve cancelar matrícula com mensalidade ${status}`, async () => {
    const conexao = new MysqlConexao();
    const repositorio = new MatriculaRepositorioMysql(conexao.pool);
    const mensalidadeRepositorio = new MensalidadeRepositorioMysql(conexao.pool);
    const idUsuario = randomUUID();
    const idAluno = randomUUID();
    const idPlano = randomUUID();

    try {
      await prepararDados(conexao, idUsuario, idAluno, idPlano);
      const matricula = Matricula.create({
        alunoId: idAluno,
        planoId: idPlano,
        dataMatricula: new Date('2026-12-07'),
        dataVencimento: new Date('2027-01-07'),
        valorContratado: 100
      });
      const mensalidade = criarMensalidade(matricula);
      await repositorio.salvarSubstituindoVencida(matricula, null, mensalidade);

      if (status === 'VENCIDA') {
        mensalidade.marcarVencida(new Date('2026-12-08'));
        await mensalidadeRepositorio.atualizar(mensalidade);
      } else if (status === 'PAGA') {
        mensalidade.marcarPaga();
        await mensalidadeRepositorio.atualizar(mensalidade);
      }

      assert.equal((await mensalidadeRepositorio.buscarPorId(mensalidade.id))?.status, status);
      matricula.cancelar();
      await repositorio.cancelarComMensalidades(matricula);

      assert.equal((await repositorio.buscarPorId(matricula.id))?.status, 'CANCELADA');
      const persistida = await mensalidadeRepositorio.buscarPorId(mensalidade.id);
      assert.equal(persistida?.status, status === 'PAGA' ? 'PAGA' : 'CANCELADA');
      assert.equal(persistida?.valor, 100);
      assert.equal(persistida?.matriculaId, matricula.id);
    } finally {
      await limparDados(conexao, idUsuario, idAluno, idPlano);
    }
  });
}

// TESTE 7 - Rollback do cancelamento
// Executar somente em banco de desenvolvimento/testes.
test('Deve desfazer o cancelamento quando a atualização da mensalidade falhar', async () => {
  const conexao = new MysqlConexao();
  const repositorio = new MatriculaRepositorioMysql(conexao.pool);
  const mensalidadeRepositorio = new MensalidadeRepositorioMysql(conexao.pool);
  const idUsuario = randomUUID();
  const idAluno = randomUUID();
  const idPlano = randomUUID();
  const trigger = `teste_cancel_${randomUUID().replace(/-/g, '')}`;
  let triggerCriado = false;

  try {
    await prepararDados(conexao, idUsuario, idAluno, idPlano);
    const matricula = Matricula.create({
      alunoId: idAluno,
      planoId: idPlano,
      dataMatricula: new Date('2026-12-07'),
      dataVencimento: new Date('2027-01-07'),
      valorContratado: 100
    });
    const mensalidade = criarMensalidade(matricula);
    await repositorio.salvarSubstituindoVencida(matricula, null, mensalidade);

    // UUID gerado internamente; trigger restrito à cobrança deste teste.
    assert.match(mensalidade.id, /^[0-9a-f-]{36}$/i);
    await conexao.pool.query(`
      CREATE TRIGGER ${trigger}
      BEFORE UPDATE ON MENSALIDADE
      FOR EACH ROW
      BEGIN
        IF OLD.id_mensalidade = '${mensalidade.id}'
           AND NEW.status = 'CANCELADA' THEN
          SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Falha proposital no cancelamento';
        END IF;
      END
    `);
    triggerCriado = true;

    matricula.cancelar();
    await assert.rejects(
      () => repositorio.cancelarComMensalidades(matricula),
      { code: 'ER_SIGNAL_EXCEPTION', message: 'Falha proposital no cancelamento' }
    );

    assert.equal((await repositorio.buscarPorId(matricula.id))?.status, 'ATIVA');
    assert.equal((await mensalidadeRepositorio.buscarPorId(mensalidade.id))?.status, 'PENDENTE');
  } finally {
    try {
      if (triggerCriado) {
        await conexao.pool.query(`DROP TRIGGER IF EXISTS ${trigger}`);
      }
    } finally {
      await limparDados(conexao, idUsuario, idAluno, idPlano);
    }
  }
});
