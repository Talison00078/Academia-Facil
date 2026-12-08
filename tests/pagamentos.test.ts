import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  Pagamento,
  type FormaPagamento
} from '../src/dominio/entidades/Pagamento';

import { Mensalidade } from '../src/dominio/entidades/Mensalidade';
import { Matricula } from '../src/dominio/entidades/Matricula';

import type { PagamentoRepositorio } from '../src/dominio/repositorios/PagamentoRepositorio';
import type { MensalidadeRepositorio } from '../src/dominio/repositorios/MensalidadeRepositorio';
import type { MatriculaRepositorio } from '../src/dominio/repositorios/MatriculaRepositorio';

import { CreatePagamento } from '../src/aplicacao/usecase/pagamento/CreatePagamento';
import { FindPagamento } from '../src/aplicacao/usecase/pagamento/FindPagamento';
import { ListPagamento } from '../src/aplicacao/usecase/pagamento/ListPagamento';

import { dataReferenciaBrasilia } from '../src/dominio/shared/datas';
import { ErroValidacao } from '../src/dominio/shared/validacoes';

// Repositório em memória

class PagamentoRepositorioMemoria
  implements PagamentoRepositorio {

  private dados = new Map<
    string,
    ReturnType<Pagamento['toPersistence']>
  >();

  constructor(
    private readonly mensalidades: Map<string, Mensalidade>
  ) {}

  async registrarComQuitacao(
    pagamento: Pagamento
  ): Promise<void> {

    const mensalidade = this.mensalidades.get(
      pagamento.mensalidadeId
    );

    if (!mensalidade) {
      throw new ErroValidacao(
        'Mensalidade não encontrada.'
      );
    }

    if (await this.buscarPorMensalidade(mensalidade.id)) {
      throw new ErroValidacao(
        'Esta mensalidade já possui um pagamento.'
      );
    }

    mensalidade.marcarPaga();

    this.dados.set(
      pagamento.id,
      pagamento.toPersistence()
    );
  }

  async buscarPorId(
    id: string
  ): Promise<Pagamento | null> {

    const dados = this.dados.get(id);

    return dados
      ? Pagamento.fromPersistence(dados)
      : null;
  }

  async buscarPorMensalidade(
    mensalidadeId: string
  ): Promise<Pagamento | null> {

    const pagamentos = await this.listar();

    return pagamentos.find(
      pagamento =>
        pagamento.mensalidadeId === mensalidadeId
    ) ?? null;
  }

  async listar(): Promise<Pagamento[]> {

    return Array.from(this.dados.values()).map(
      dados => Pagamento.fromPersistence(dados)
    );
  }

  inserirParaTeste(pagamento: Pagamento): void {
    this.dados.set(
      pagamento.id,
      pagamento.toPersistence()
    );
  }
}

// Preparação do cenário

function adicionarDias(data: Date, dias: number): Date {
  const resultado = new Date(data.getTime());

  resultado.setUTCDate(
    resultado.getUTCDate() + dias
  );

  return resultado;
}

function prepararCenario(
  inicioDias = -5,
  vencimentoDias = 25
) {

  const hoje = dataReferenciaBrasilia();

  const matricula = Matricula.create({
    alunoId: 'aluno-1',
    planoId: 'plano-1',
    valorContratado: 100,
    dataMatricula: adicionarDias(hoje, inicioDias),
    dataVencimento: adicionarDias(hoje, vencimentoDias)
  });

  const inicio = matricula.dataMatricula;

  const mensalidade = Mensalidade.create({
    matriculaId: matricula.id,
    competencia: new Date(Date.UTC(
      inicio.getUTCFullYear(),
      inicio.getUTCMonth(),
      1
    )),
    valor: matricula.valorContratado,
    dataVencimento: inicio
  });

  const mensalidades = new Map([
    [mensalidade.id, mensalidade]
  ]);

  const matriculas = new Map([
    [matricula.id, matricula]
  ]);

  const mensalidadeRepositorio: Pick<
    MensalidadeRepositorio,
    'buscarPorId'
  > = {

    async buscarPorId(id: string) {

      const entidade = mensalidades.get(id);

      return entidade
        ? Mensalidade.fromPersistence(
            entidade.toPersistence()
          )
        : null;
    }
  };

  const matriculaRepositorio: Pick<
    MatriculaRepositorio,
    'buscarPorId'
  > = {

    async buscarPorId(id: string) {

      const entidade = matriculas.get(id);

      return entidade
        ? Matricula.fromPersistence(
            entidade.toPersistence()
          )
        : null;
    }
  };

  const pagamentos =
    new PagamentoRepositorioMemoria(mensalidades);

  const criarPagamento = new CreatePagamento(
    pagamentos,
    mensalidadeRepositorio as MensalidadeRepositorio,
    matriculaRepositorio as MatriculaRepositorio
  );

  const input = {
    idMensalidade: mensalidade.id,
    valor: 100,
    formaPagamento: 'PIX' as FormaPagamento
  };

  return {
    hoje,
    matricula,
    mensalidade,
    matriculas,
    mensalidades,
    pagamentos,
    criarPagamento,
    input
  };
}

// TESTES DA ENTIDADE

test('Deve criar pagamento com UUID válido', () => {

  const pagamento = Pagamento.create({
    mensalidadeId: 'mensalidade-1',
    valor: 100,
    dataPagamento: dataReferenciaBrasilia(),
    formaPagamento: 'PIX',
    comprovanteUrl: null
  });

  assert.match(
    pagamento.id,
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  );

  assert.equal(pagamento.valor, 100);
  assert.equal(pagamento.formaPagamento, 'PIX');
});

test('Deve rejeitar valor negativo', () => {

  assert.throws(() => Pagamento.create({
    mensalidadeId: 'mensalidade-1',
    valor: -100,
    dataPagamento: dataReferenciaBrasilia(),
    formaPagamento: 'PIX',
    comprovanteUrl: null
  }), ErroValidacao);
});

test('Deve rejeitar forma de pagamento inválida', () => {

  assert.throws(() => Pagamento.create({
    mensalidadeId: 'mensalidade-1',
    valor: 100,
    dataPagamento: dataReferenciaBrasilia(),
    formaPagamento: 'INVALIDA' as FormaPagamento,
    comprovanteUrl: null
  }), /Forma de pagamento inválida/);
});

test('Deve preservar o encapsulamento da data', () => {

  const data = new Date('2026-01-01');

  const pagamento = Pagamento.create({
    mensalidadeId: 'mensalidade-1',
    valor: 100,
    dataPagamento: data,
    formaPagamento: 'PIX',
    comprovanteUrl: null
  });

  data.setUTCFullYear(2030);

  pagamento.dataPagamento.setUTCFullYear(2040);

  assert.equal(
    pagamento.dataPagamento.toISOString().slice(0, 10),
    '2026-01-01'
  );
});

test('Deve rejeitar comprovante acima de 255 caracteres', () => {

  assert.throws(() => Pagamento.create({
    mensalidadeId: 'mensalidade-1',
    valor: 100,
    dataPagamento: dataReferenciaBrasilia(),
    formaPagamento: 'PIX',
    comprovanteUrl: 'a'.repeat(256)
  }), /255 caracteres/);
});

// TESTES DO CASO DE USO

test('Deve registrar pagamento e quitar mensalidade', async () => {

  const c = prepararCenario();

  const resultado =
    await c.criarPagamento.execute(c.input);

  const pagamento =
    await c.pagamentos.buscarPorId(resultado.id);

  assert.ok(pagamento);
  assert.equal(pagamento.valor, 100);
  assert.equal(pagamento.mensalidadeId, c.mensalidade.id);
  assert.equal(pagamento.formaPagamento, 'PIX');
  assert.equal(pagamento.comprovanteUrl, null);

  assert.equal(
    c.mensalidade.status,
    'PAGA'
  );

  assert.equal(
    (await c.pagamentos.listar()).length,
    1
  );
});

test('Deve rejeitar mensalidade inexistente', async () => {

  const c = prepararCenario();

  await assert.rejects(
    () => c.criarPagamento.execute({
      ...c.input,
      idMensalidade: 'inexistente'
    }),
    /Mensalidade não encontrada/
  );

  assert.equal((await c.pagamentos.listar()).length, 0);
});

test('Deve rejeitar matrícula inexistente', async () => {

  const c = prepararCenario();

  c.matriculas.clear();

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /Matrícula não encontrada/
  );
});

test('Deve rejeitar matrícula cancelada', async () => {

  const c = prepararCenario();

  c.matricula.cancelar();

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /A matrícula não está vigente/
  );

  assert.equal(c.mensalidade.status, 'PENDENTE');
});

test('Deve rejeitar matrícula com status VENCIDA', async () => {

  const c = prepararCenario(-30, -1);

  c.matricula.marcarVencida();

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /A matrícula não está vigente/
  );
});

test('Deve rejeitar matrícula expirada ainda marcada como ATIVA', async () => {

  const c = prepararCenario(-30, -1);

  assert.equal(c.matricula.status, 'ATIVA');

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /A matrícula não está vigente/
  );
});

test('Deve rejeitar matrícula com início futuro', async () => {

  const c = prepararCenario(1, 30);

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /A matrícula não está vigente/
  );
});

test('Deve rejeitar mensalidade cancelada', async () => {

  const c = prepararCenario();

  c.mensalidade.cancelar();

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /Esta mensalidade não pode ser paga/
  );
});

test('Deve rejeitar mensalidade já paga', async () => {

  const c = prepararCenario();

  c.mensalidade.marcarPaga();

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /Esta mensalidade não pode ser paga/
  );
});

test('Deve rejeitar pagamento inferior à mensalidade', async () => {

  const c = prepararCenario();

  await assert.rejects(
    () => c.criarPagamento.execute({
      ...c.input,
      valor: 50
    }),
    /valor integral da mensalidade/
  );

  assert.equal(c.mensalidade.status, 'PENDENTE');
  assert.equal((await c.pagamentos.listar()).length, 0);
});

test('Deve rejeitar pagamento superior à mensalidade', async () => {

  const c = prepararCenario();

  await assert.rejects(
    () => c.criarPagamento.execute({
      ...c.input,
      valor: 150
    }),
    /valor integral da mensalidade/
  );

  assert.equal(c.mensalidade.status, 'PENDENTE');
  assert.equal((await c.pagamentos.listar()).length, 0);
});

test('Deve impedir pagamento duplicado', async () => {

  const c = prepararCenario();

  await c.criarPagamento.execute(c.input);

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /Esta mensalidade não pode ser paga/
  );

  assert.equal((await c.pagamentos.listar()).length, 1);
});

test('Deve detectar pagamento existente mesmo com mensalidade pendente', async () => {

  const c = prepararCenario();

  const pagamento = Pagamento.create({
    mensalidadeId: c.mensalidade.id,
    valor: 100,
    dataPagamento: c.hoje,
    formaPagamento: 'PIX',
    comprovanteUrl: null
  });

  c.pagamentos.inserirParaTeste(pagamento);

  await assert.rejects(
    () => c.criarPagamento.execute(c.input),
    /Esta mensalidade já possui um pagamento/
  );

  assert.equal((await c.pagamentos.listar()).length, 1);
});

test('Deve aceitar mensalidade vencida com matrícula vigente', async () => {

  const c = prepararCenario();

  c.mensalidade.marcarVencida(c.hoje);

  assert.equal(c.mensalidade.status, 'VENCIDA');

  await c.criarPagamento.execute(c.input);

  assert.equal(c.mensalidade.status, 'PAGA');
});

test('Deve aceitar pagamento no último dia da matrícula', async () => {

  const c = prepararCenario(-30, 0);

  await c.criarPagamento.execute(c.input);

  assert.equal(c.mensalidade.status, 'PAGA');
});

test('Deve rejeitar forma inválida pelo caso de uso', async () => {

  const c = prepararCenario();

  await assert.rejects(
    () => c.criarPagamento.execute({
      ...c.input,
      formaPagamento: 'INVALIDA' as FormaPagamento
    }),
    /Forma de pagamento inválida/
  );

  assert.equal(c.mensalidade.status, 'PENDENTE');
  assert.equal((await c.pagamentos.listar()).length, 0);
});

// TESTES DE CONSULTA

test('Deve buscar pagamento pelo UUID', async () => {

  const c = prepararCenario();

  const criado =
    await c.criarPagamento.execute(c.input);

  const buscar = new FindPagamento(c.pagamentos);

  const resultado = await buscar.execute({
    id: criado.id
  });

  assert.equal(resultado?.id, criado.id);
  assert.equal(resultado?.valor, 100);
  assert.equal(resultado?.formaPagamento, 'PIX');
  assert.equal(resultado?.idMensalidade, c.mensalidade.id);

  assert.equal(
    resultado?.dataPagamento,
    c.hoje.toISOString().slice(0, 10)
  );
});

test('Deve retornar null para pagamento inexistente', async () => {

  const c = prepararCenario();

  const buscar = new FindPagamento(c.pagamentos);

  const resultado = await buscar.execute({
    id: 'inexistente'
  });

  assert.equal(resultado, null);
});

test('Deve listar pagamentos registrados', async () => {

  const c = prepararCenario();

  await c.criarPagamento.execute(c.input);

  const listar = new ListPagamento(c.pagamentos);

  const resultado = await listar.execute();

  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].valor, 100);
});

test('Deve retornar lista vazia sem pagamentos', async () => {

  const c = prepararCenario();

  const listar = new ListPagamento(c.pagamentos);

  assert.deepEqual(await listar.execute(), []);
});