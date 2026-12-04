import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CreatePlano } from '../src/aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../src/aplicacao/usecase/plano/ListPlano';
import { Plano } from '../src/dominio/entidades/Plano';
import type { PlanoRepositorio } from '../src/dominio/repositorios/PlanoRepositorio';
import { ErroValidacao } from '../src/dominio/shared/validacoes';

class PlanoRepositorioMemoria implements PlanoRepositorio {
  readonly planos: Plano[] = [];

  async salvar(plano: Plano): Promise<void> {
    this.planos.push(plano);
  }

  async buscarPorId(id: string): Promise<Plano | null> {
    return this.planos.find(plano => plano.id === id) ?? null;
  }

  async listar(): Promise<Plano[]> {
    return [...this.planos];
  }
}

test('cria plano com UUID e inativo por padrão', () => {
  const plano = Plano.create({
    nome: '  Mensal  ',
    valor: 99.9,
    duracaoMeses: 1,
  });

  assert.match(plano.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(plano.nome, 'Mensal');
  assert.equal(plano.ativo, false);
});

test('rejeita valor negativo e não persiste o plano inválido', async () => {
  const repositorio = new PlanoRepositorioMemoria();
  const criarPlano = new CreatePlano(repositorio);

  await assert.rejects(
    criarPlano.execute({
      nome: 'Mensal',
      valor: -1,
      duracaoMeses: 1,
    }),
    ErroValidacao,
  );
  assert.equal(repositorio.planos.length, 0);
});

test('CreatePlano persiste a entidade e devolve o UUID', async () => {
  const repositorio = new PlanoRepositorioMemoria();
  const criarPlano = new CreatePlano(repositorio);

  const resultado = await criarPlano.execute({
    nome: 'Mensal',
    valor: 99.9,
    duracaoMeses: 1,
  });

  assert.equal(repositorio.planos.length, 1);
  assert.equal(resultado.id, repositorio.planos[0].id);
  assert.equal(repositorio.planos[0].ativo, false);
});

test('ListPlano devolve apenas os campos públicos dos planos', async () => {
  const repositorio = new PlanoRepositorioMemoria();
  const plano = Plano.create({
    nome: 'Mensal',
    valor: 99.9,
    duracaoMeses: 1,
  });
  await repositorio.salvar(plano);

  const resultado = await new ListPlano(repositorio).execute(undefined);

  assert.deepEqual(resultado, {
    planos: [
      {
        id: plano.id,
        nome: 'Mensal',
        valor: 99.9,
        duracaoMeses: 1,
        ativo: false,
      },
    ],
  });
});
