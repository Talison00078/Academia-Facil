"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = require("node:test");
const CreatePlano_1 = require("../src/aplicacao/usecase/plano/CreatePlano");
const ListPlano_1 = require("../src/aplicacao/usecase/plano/ListPlano");
const Plano_1 = require("../src/dominio/entidades/Plano");
const validacoes_1 = require("../src/dominio/shared/validacoes");
class PlanoRepositorioMemoria {
    planos = [];
    async salvar(plano) {
        this.planos.push(plano);
    }
    async buscarPorId(id) {
        return this.planos.find(plano => plano.id === id) ?? null;
    }
    async listar() {
        return [...this.planos];
    }
}
(0, node_test_1.test)('cria plano com UUID e inativo por padrão', () => {
    const plano = Plano_1.Plano.create({
        nome: '  Mensal  ',
        valor: 99.9,
        duracaoMeses: 1,
    });
    strict_1.default.match(plano.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    strict_1.default.equal(plano.nome, 'Mensal');
    strict_1.default.equal(plano.ativo, false);
});
(0, node_test_1.test)('rejeita valor negativo e não persiste o plano inválido', async () => {
    const repositorio = new PlanoRepositorioMemoria();
    const criarPlano = new CreatePlano_1.CreatePlano(repositorio);
    await strict_1.default.rejects(criarPlano.execute({
        nome: 'Mensal',
        valor: -1,
        duracaoMeses: 1,
    }), validacoes_1.ErroValidacao);
    strict_1.default.equal(repositorio.planos.length, 0);
});
(0, node_test_1.test)('CreatePlano persiste a entidade e devolve o UUID', async () => {
    const repositorio = new PlanoRepositorioMemoria();
    const criarPlano = new CreatePlano_1.CreatePlano(repositorio);
    const resultado = await criarPlano.execute({
        nome: 'Mensal',
        valor: 99.9,
        duracaoMeses: 1,
    });
    strict_1.default.equal(repositorio.planos.length, 1);
    strict_1.default.equal(resultado.id, repositorio.planos[0].id);
    strict_1.default.equal(repositorio.planos[0].ativo, false);
});
(0, node_test_1.test)('ListPlano devolve apenas os campos públicos dos planos', async () => {
    const repositorio = new PlanoRepositorioMemoria();
    const plano = Plano_1.Plano.create({
        nome: 'Mensal',
        valor: 99.9,
        duracaoMeses: 1,
    });
    await repositorio.salvar(plano);
    const resultado = await new ListPlano_1.ListPlano(repositorio).execute(undefined);
    strict_1.default.deepEqual(resultado, {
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
