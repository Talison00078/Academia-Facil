import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Mensalidade } from '../src/dominio/entidades/Mensalidade';
import { Matricula } from '../src/dominio/entidades/Matricula';
import { Aluno } from '../src/dominio/entidades/Aluno';
import { Plano } from '../src/dominio/entidades/Plano';

import type { MatriculaRepositorio } from '../src/dominio/repositorios/MatriculaRepositorio';
import type { AlunoRepositorio } from '../src/dominio/repositorios/AlunoRepositorio';
import type { PlanoRepositorio } from '../src/dominio/repositorios/PlanoRepositorio';

import { CreateMatricula } from '../src/aplicacao/usecase/matricula/CreateMatricula';
import { FindMatricula } from '../src/aplicacao/usecase/matricula/FindMatricula';
import { ListMatricula } from '../src/aplicacao/usecase/matricula/ListMatricula';
import { CancelarMatricula } from '../src/aplicacao/usecase/matricula/CancelarMatricula';
import { VerificarMatriculasVencidas } from '../src/aplicacao/usecase/matricula/VerificarMatriculasVencidas';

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

  async buscarPorUsuario(idUsuario: string): Promise<Aluno | null> {
    const alunos = await this.listar();

    return alunos.find(
      aluno => aluno.usuarioId === idUsuario
    ) ?? null;
  }

  async buscarPorCpf(cpf: string): Promise<Aluno | null> {
    const alunos = await this.listar();

    return alunos.find(
      aluno => aluno.cpf === cpf
    ) ?? null;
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

class PlanoRepositorioMemoria implements PlanoRepositorio {

  private dados = new Map<
    string,
    ReturnType<Plano['toPersistence']>
  >();

  async salvar(plano: Plano): Promise<void> {
    this.dados.set(plano.id, plano.toPersistence());
  }

  async buscarPorId(id: string): Promise<Plano | null> {
    const dados = this.dados.get(id);
    return dados ? Plano.fromPersistence(dados) : null;
  }

  async listar(): Promise<Plano[]> {
    return Array.from(this.dados.values()).map(
      dados => Plano.fromPersistence(dados)
    );
  }

  async atualizar(plano: Plano): Promise<void> {
    await this.salvar(plano);
  }
}

class MatriculaRepositorioMemoria implements MatriculaRepositorio {

  private mensalidades = new Map<
    string,
    ReturnType<Mensalidade['toPersistence']>
  >();

  async listarMensalidadesPorMatricula(id: string): Promise<Mensalidade[]> {
    return Array.from(this.mensalidades.values())
      .filter(dados => dados.matriculaId === id)
      .map(dados => Mensalidade.fromPersistence(dados));
  }

  private dados = new Map<
    string,
    ReturnType<Matricula['toPersistence']>
  >();

  async salvar(matricula: Matricula): Promise<void> {
    this.dados.set(
      matricula.id,
      matricula.toPersistence()
    );
  }

  async salvarSubstituindoVencida(
    matricula: Matricula,
    vencida: Matricula | null,
    mensalidade: Mensalidade
  ): Promise<void> {

    if (mensalidade.matriculaId !== matricula.id) {
      throw new Error('A mensalidade não pertence à matrícula.');
    }

    if (vencida) {
      this.dados.set(
        vencida.id,
        vencida.toPersistence()
      );
    }

    this.dados.set(
      matricula.id,
      matricula.toPersistence()
    );

    this.mensalidades.set(mensalidade.id, mensalidade.toPersistence());
  }

  async buscarPorId(id: string): Promise<Matricula | null> {
    const dados = this.dados.get(id);

    return dados
      ? Matricula.fromPersistence(dados)
      : null;
  }

  async buscarAtivaPorAluno(
    alunoId: string
  ): Promise<Matricula | null> {

    const matriculas = await this.listarPorAluno(alunoId);

    return matriculas.find(
      matricula => matricula.status === 'ATIVA'
    ) ?? null;
  }

  async listarPorAluno(alunoId: string): Promise<Matricula[]> {
    const matriculas = await this.listar();

    return matriculas.filter(
      matricula => matricula.alunoId === alunoId
    );
  }

  async listar(): Promise<Matricula[]> {
    return Array.from(this.dados.values()).map(
      dados => Matricula.fromPersistence(dados)
    );
  }

  async atualizar(matricula: Matricula): Promise<void> {
    await this.salvar(matricula);
  }

  async marcarVencidas(dataReferencia: Date): Promise<number> {
    let quantidade = 0;

    const referencia = dataReferencia.toISOString().slice(0, 10);

    for (const matricula of await this.listar()) {

      const vencimento = matricula.dataVencimento
        .toISOString()
        .slice(0, 10);

      if (
        matricula.status === 'ATIVA' &&
        vencimento < referencia
      ) {
        matricula.marcarVencida();

        await this.atualizar(matricula);

        quantidade++;
      }
    }

    return quantidade;
  }

  async cancelarComMensalidades(
        matricula: Matricula
        ): Promise<void> {

        await this.atualizar(matricula);

        for (const dados of this.mensalidades.values()) {

            if (
            dados.matriculaId === matricula.id &&
            (
                dados.status === 'PENDENTE' ||
                dados.status === 'VENCIDA'
            )
            ) {

            const mensalidade =
                Mensalidade.fromPersistence(dados);

            mensalidade.cancelar();

            this.mensalidades.set(
                mensalidade.id,
                mensalidade.toPersistence()
            );
            }
        }
    }
}
async function prepararCenario() {
  const alunos = new AlunoRepositorioMemoria();
  const planos = new PlanoRepositorioMemoria();
  const matriculas = new MatriculaRepositorioMemoria();

  const aluno = Aluno.create({
    usuarioId: globalThis.crypto.randomUUID(),
    cpf: '52998224725',
    dataNascimento: new Date('2000-01-01')
  });

  const plano = Plano.create({
    nome: 'Plano Mensal',
    valor: 100,
    duracaoMeses: 1
  });

  await alunos.salvar(aluno);
  await planos.salvar(plano);

  const criarMatricula = new CreateMatricula(
    matriculas,
    alunos,
    planos
  );

  return {
    alunos,
    planos,
    matriculas,
    aluno,
    plano,
    criarMatricula
  };
}
test('Deve criar matrícula com UUID e status ATIVA', () => {
  const matricula = Matricula.create({
    valorContratado: 100,
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    dataMatricula: new Date('2026-01-01'),
    dataVencimento: new Date('2026-02-01')
  });

  assert.match(
    matricula.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  );

  assert.equal(matricula.status, 'ATIVA');
});

test('Deve rejeitar vencimento anterior à matrícula', () => {
  assert.throws(() => {
    Matricula.create({
      valorContratado: 100,
      alunoId: 'aluno-1',
      planoId: 'plano-1',
      dataMatricula: new Date('2026-02-01'),
      dataVencimento: new Date('2026-01-01')
    });
  }, /Vencimento anterior à matrícula/);
});

test('Deve preservar o encapsulamento das datas', () => {
  const inicio = new Date('2026-01-01');

  const matricula = Matricula.create({
    valorContratado: 100,
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    dataMatricula: inicio,
    dataVencimento: new Date('2026-02-01')
  });

  inicio.setUTCFullYear(2030);

  const data = matricula.dataMatricula;
  data.setUTCFullYear(2040);

  assert.equal(
    matricula.dataMatricula.toISOString().slice(0, 10),
    '2026-01-01'
  );
});

test('Deve cancelar uma matrícula', () => {
  const matricula = Matricula.create({
    valorContratado: 100,
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    dataMatricula: new Date('2026-01-01'),
    dataVencimento: new Date('2026-02-01')
  });

  matricula.cancelar();

  assert.equal(matricula.status, 'CANCELADA');
});

test('Deve impedir cancelamento duplicado', () => {
  const matricula = Matricula.create({
    valorContratado: 100,
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    dataMatricula: new Date('2026-01-01'),
    dataVencimento: new Date('2026-02-01')
  });

  matricula.cancelar();

  assert.throws(
    () => matricula.cancelar(),
    /Matrícula já cancelada/
  );
});
test('Deve criar uma matrícula válida', async () => {
  const c = await prepararCenario();

  const resultado = await c.criarMatricula.execute({
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  });

  const matricula = await c.matriculas.buscarPorId(
    resultado.id
  );

  assert.ok(matricula);
  assert.equal(matricula.status, 'ATIVA');
  assert.equal(matricula.alunoId, c.aluno.id);
  assert.equal(matricula.planoId, c.plano.id);
  assert.equal(matricula.valorContratado, c.plano.valor);
});

test('Deve rejeitar aluno inexistente', async () => {
  const c = await prepararCenario();

  await assert.rejects(
    () => c.criarMatricula.execute({
      idAluno: 'inexistente',
      idPlano: c.plano.id
    }),
    /Aluno não encontrado/
  );

  assert.equal((await c.matriculas.listar()).length, 0);
});

test('Deve rejeitar plano inexistente', async () => {
  const c = await prepararCenario();

  await assert.rejects(
    () => c.criarMatricula.execute({
      idAluno: c.aluno.id,
      idPlano: 'inexistente'
    }),
    /Plano não encontrado/
  );

  assert.equal((await c.matriculas.listar()).length, 0);
});

test('Deve rejeitar plano inativo', async () => {
  const c = await prepararCenario();

  c.plano.desativar();
  await c.planos.atualizar(c.plano);

  await assert.rejects(
    () => c.criarMatricula.execute({
      idAluno: c.aluno.id,
      idPlano: c.plano.id
    }),
    /O plano está inativo/
  );

  assert.equal((await c.matriculas.listar()).length, 0);
});

test('Deve impedir matrícula ativa duplicada', async () => {
  const c = await prepararCenario();

  const input = {
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  };

  await c.criarMatricula.execute(input);

  await assert.rejects(
    () => c.criarMatricula.execute(input),
    /O aluno já possui uma matrícula ativa/
  );

  assert.equal((await c.matriculas.listar()).length, 1);
});

test('Deve substituir uma matrícula vencida', async () => {
  const c = await prepararCenario();

  const antiga = Matricula.create({
    valorContratado: 100,
    alunoId: c.aluno.id,
    planoId: c.plano.id,
    dataMatricula: new Date('2020-01-01'),
    dataVencimento: new Date('2020-02-01')
  });

  await c.matriculas.salvar(antiga);

  const resultado = await c.criarMatricula.execute({
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  });

  const anterior = await c.matriculas.buscarPorId(antiga.id);
  const nova = await c.matriculas.buscarPorId(resultado.id);

  assert.equal(anterior?.status, 'VENCIDA');
  assert.equal(nova?.status, 'ATIVA');
  assert.equal((await c.matriculas.listar()).length, 2);
});
test('Deve buscar matrícula pelo UUID', async () => {
  const c = await prepararCenario();

  const resultado = await c.criarMatricula.execute({
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  });

  const buscar = new FindMatricula(c.matriculas);

  const matricula = await buscar.execute({
    id: resultado.id
  });

  assert.equal(matricula?.id, resultado.id);
  assert.equal(matricula?.status, 'ATIVA');
});

test('Deve listar matrículas', async () => {
  const c = await prepararCenario();

  await c.criarMatricula.execute({
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  });

  const listar = new ListMatricula(c.matriculas);

  const resultado = await listar.execute();

  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].idAluno, c.aluno.id);
});

test('Deve cancelar matrícula pelo caso de uso', async () => {
  const c = await prepararCenario();

  const criada = await c.criarMatricula.execute({
    idAluno: c.aluno.id,
    idPlano: c.plano.id
  });

  const cancelar = new CancelarMatricula(c.matriculas);

  const resultado = await cancelar.execute({
    id: criada.id
  });

  assert.equal(resultado?.status, 'CANCELADA');

  const persistida = await c.matriculas.buscarPorId(criada.id);

  assert.equal(persistida?.status, 'CANCELADA');
});
test('Deve atualizar somente matrículas ativas expiradas', async () => {
  const c = await prepararCenario();

  const criar = (alunoId: string, vencimento: string) =>
    Matricula.create({
      valorContratado: 100,
      alunoId,
      planoId: c.plano.id,
      dataMatricula: new Date('2026-01-01'),
      dataVencimento: new Date(vencimento)
    });

  const expirada = criar('aluno-1', '2026-02-01');
  const valida = criar('aluno-2', '2026-04-01');
  const cancelada = criar('aluno-3', '2026-02-01');
  const venceHoje = criar('aluno-4', '2026-03-01');

  cancelada.cancelar();

  await c.matriculas.salvar(expirada);
  await c.matriculas.salvar(valida);
  await c.matriculas.salvar(cancelada);
  await c.matriculas.salvar(venceHoje);

  const verificar = new VerificarMatriculasVencidas(
    c.matriculas
  );

  const referencia = new Date('2026-03-01');

  const quantidade = await verificar.execute(referencia);

  assert.equal(quantidade, 1);

  assert.equal(
    (await c.matriculas.buscarPorId(expirada.id))?.status,
    'VENCIDA'
  );

  assert.equal(
    (await c.matriculas.buscarPorId(valida.id))?.status,
    'ATIVA'
  );

  assert.equal(
    (await c.matriculas.buscarPorId(cancelada.id))?.status,
    'CANCELADA'
  );

  assert.equal(
    (await c.matriculas.buscarPorId(venceHoje.id))?.status,
    'ATIVA'
  );

  // Verificar idempotência
  assert.equal(await verificar.execute(referencia), 0);
});

test('Deve rejeitar valor contratado negativo', () => {
  assert.throws(() => Matricula.create({
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    dataMatricula: new Date('2026-01-01'),
    dataVencimento: new Date('2026-02-01'),
    valorContratado: -10
  }));
});

test('Deve preservar o valor contratado após reajuste do plano', async () => {
  const c = await prepararCenario();
  c.plano.alterarValor(80);
  await c.planos.atualizar(c.plano);

  const input = { idAluno: c.aluno.id, idPlano: c.plano.id };
  const antiga = await c.criarMatricula.execute(input);

  c.plano.alterarValor(100);
  await c.planos.atualizar(c.plano);

  const buscar = new FindMatricula(c.matriculas);
  assert.equal((await buscar.execute({ id: antiga.id }))?.valorContratado, 80);

  const cancelar = new CancelarMatricula(c.matriculas);
  const cancelada = await cancelar.execute({ id: antiga.id });
  assert.equal(cancelada?.valorContratado, 80);

  const nova = await c.criarMatricula.execute(input);
  assert.equal((await buscar.execute({ id: nova.id }))?.valorContratado, 100);
  assert.equal((await buscar.execute({ id: antiga.id }))?.valorContratado, 80);
});


test('Deve gerar a mensalidade inicial vinculada à matrícula', async () => {
  const c = await prepararCenario();
  const resultado = await c.criarMatricula.execute({
    idAluno: c.aluno.id, idPlano: c.plano.id
  });
  const matricula = await c.matriculas.buscarPorId(resultado.id);
  assert.ok(matricula);
  const cobrancas = await c.matriculas.listarMensalidadesPorMatricula(resultado.id);
  assert.equal(cobrancas.length, 1);
  const mensalidade = cobrancas[0];
  assert.equal(mensalidade.matriculaId, matricula.id);
  assert.equal(mensalidade.status, 'PENDENTE');
  assert.equal(mensalidade.valor, matricula.valorContratado);
  assert.equal(mensalidade.dataVencimento.toISOString(), matricula.dataMatricula.toISOString());
  const inicio = matricula.dataMatricula;
  assert.equal(mensalidade.competencia.toISOString(),
    new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1)).toISOString());
});

test('Deve rejeitar plano com duração superior a um mês', async () => {
  const c = await prepararCenario();
  const trimestral = Plano.create({ nome: 'Plano Trimestral', valor: 100, duracaoMeses: 3 });
  await c.planos.salvar(trimestral);
  await assert.rejects(() => c.criarMatricula.execute({
    idAluno: c.aluno.id, idPlano: trimestral.id
  }), /somente planos mensais são suportados/);
  assert.equal((await c.matriculas.listar()).length, 0);
});

test('Deve preservar o valor da mensalidade após reajuste do plano', async () => {
  const c = await prepararCenario();
  c.plano.alterarValor(80);
  await c.planos.atualizar(c.plano);
  const resultado = await c.criarMatricula.execute({
    idAluno: c.aluno.id, idPlano: c.plano.id
  });
  c.plano.alterarValor(100);
  await c.planos.atualizar(c.plano);
  const cobrancas = await c.matriculas.listarMensalidadesPorMatricula(resultado.id);
  assert.equal(cobrancas.length, 1);
  assert.equal(cobrancas[0].valor, 80);
});