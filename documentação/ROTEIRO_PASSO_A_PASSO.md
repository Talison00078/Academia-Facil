# Roteiro passo a passo para continuar o Academia Fácil

Este roteiro transforma o estado atual do projeto e os materiais recebidos em
uma sequência de trabalho. Ele foi escrito para você saber o que criar, em
qual arquivo colocar cada trecho e como conferir o resultado. **As pastas-base
do fluxo de planos existem, mas a maioria ainda contém somente `.gitkeep`: os
exemplos deste roteiro não significam que esses arquivos já estejam criados.**

Leia uma etapa, implemente-a, teste-a e só então avance. As pastas vazias
contêm `.gitkeep` apenas para serem mantidas pelo Git; implemente cada camada
quando chegar à etapa correspondente.

### Como usar os exemplos

1. Confira o caminho escrito antes de cada exemplo.
2. Se o arquivo não existir, crie-o nesse caminho; se já existir, compare-o
   com o exemplo e não cole uma segunda cópia por cima.
3. Não copie os marcadores da cerca, como ```` ```ts ```` ou ```` ``` ````.
4. Os imports relativos (`../` e `../../`) são relativos ao arquivo que os
   contém; copie-os exatamente como aparecem.
5. Salve o arquivo e só então siga para o próximo.

Quando um exemplo for apenas um esboço ou depender de uma decisão ainda aberta,
isso estará escrito logo antes dele. Não trate um esboço como código executável.

## Como seguir este roteiro sem se perder

### Resultado esperado

Ao final do roteiro inicial, o projeto deverá aceitar `POST /planos` e
`GET /planos`, criar um plano no banco escolhido e devolver os dados pela API.
Os demais módulos devem ser feitos somente depois que esse fluxo estiver
funcionando.

### Estado do fluxo

| Estado | Parte | Observação |
|---|---|---|
| Concluída | Entidade, repositório, DTOs e casos de uso | Implementados para criação e listagem |
| Concluída | MySQL, Express, composição e servidor | Código implementado; falta confirmar com seu MySQL local |
| Demonstração | Proteção de acesso | Sem login; servidor limitado a `127.0.0.1` e bloqueado em produção |
| Próxima ação | Preparar o MySQL e iniciar a API | Siga os comandos da etapa 5 e da etapa 8 |

### Primeira sessão de trabalho

Abra o terminal do VS Code e execute os comandos abaixo, um por vez. Copie a
linha `cd` até `npm install`; não copie as linhas que começam com três
crases, pois elas só marcam o bloco de código deste documento:

```bash
cd /Users/allysonchaves/Documents/GitHub/Academia-Facil
git status
npm install
```

- `cd` entra na pasta do projeto.
- `git status` mostra alterações locais; não apague alterações que já existiam.
- `npm install` instala as dependências declaradas em `package.json`; isso não
  cria o servidor nem as pastas da API.
- O aviso do macOS sobre o shell padrão (`zsh`) é informativo; não é erro do
  `npm` e você não precisa executar `chsh` para seguir este roteiro.

As decisões iniciais já foram confirmadas:

1. Banco: MySQL.
2. Identificadores: UUID em entidades e chaves estrangeiras.
3. Permissões: somente o administrador pode criar, editar e desativar planos.
4. Campos editáveis: nome, valor e duração em meses.
5. Estado inicial: plano novo começa inativo.

O fluxo de código já está criado. Para a demonstração pedida, `POST /planos`
não terá login; por isso, o servidor escuta apenas em `127.0.0.1` e recusa
iniciar com `NODE_ENV=production`. O próximo passo é preparar seu MySQL e seguir
os comandos de execução no fim deste roteiro.

## Padrão obrigatório de arquitetura

Por orientação da avaliação, a estrutura a seguir deve acompanhar o projeto
`litera_clean` fornecido pelo professor. As referências a `infraestrutura/`,
`apresentacao/`, `aplicacao/contratos/` ou `aplicacao/casos-de-uso/` em versões
anteriores deste roteiro estão substituídas pelo padrão abaixo:

```text
src/
  aplicacao/
    dto/
      plano/
    usecase/
      UseCase.ts
      plano/
  config/
    composition-root.ts
    modules/
      plano-module.ts
  dominio/
    entidades/
    repositorios/
  infra/
    bd/
      mysql/
    web/
      express/
        ApiExpress.ts
        controle/
        routes/
  server.ts
```

O nome e a responsabilidade dos diretórios devem seguir esse padrão. Não
criaremos uma camada `infraestrutura`, uma pasta `apresentacao` nem contratos
de repositório dentro de `aplicacao`.

## 1. Onde estamos agora

Hoje o código está concentrado em `src/dominio/`:

```text
src/
  dominio/
    entidades/
      Agendamento.ts
      Aluno.ts
      Aviso.ts
      FichaTreino.ts
      Frequencia.ts
      ItemTreino.ts
      Matricula.ts
      Mensalidade.ts
      Pagamento.ts
      Plano.ts
      Profissional.ts
      Reserva.ts
      Usuario.ts
      UsuarioAviso.ts
    shared/
      validacoes.ts
```

As entidades guardam dados e regras locais. O fluxo de `Plano` agora também
tem casos de uso, repositório MySQL, rotas Express, composição e scripts de
execução/teste. O código está implementado, mas ainda depende de um servidor
MySQL local e das variáveis de conexão para testar a persistência real.

Os documentos de requisitos descrevem o produto esperado; o diagrama descreve
uma proposta de banco. Nenhum dos dois, sozinho, implementa essas funções. O
guia de arquitetura em `documentação/README.md` lista divergências que precisam
ser confirmadas antes de abordar matrículas, treinos, agenda e frequência.

### Arquivos do fluxo de planos

| Caminho | Estado atual |
|---|---|
| `src/dominio/entidades/Plano.ts` | Entidade implementada com UUID e regras locais |
| `src/dominio/repositorios/PlanoRepositorio.ts` | Contrato usado pelos casos de uso |
| `src/aplicacao/` | DTOs e casos de uso `CreatePlano` e `ListPlano` |
| `src/infra/bd/mysql/` | Pool de conexão e repositório SQL |
| `src/infra/web/express/` | Controller, rotas e tratamento HTTP |
| `src/config/` e `src/server.ts` | Dependências ligadas e servidor iniciado |

Os blocos a seguir explicam o papel de cada arquivo; não cole uma segunda
cópia por cima do código que já existe.

## 2. Como as camadas vão conversar

O fluxo geral que vamos construir é:

```text
src/server.ts
  → infra/web/express/ApiExpress.ts
  → infra/web/express/routes/
  → infra/web/express/controle/
  → aplicacao/usecase/<modulo>/
  → dominio/entidades/ e dominio/repositorios/
  → infra/bd/mysql/
```

Os DTOs de entrada e saída ficam em `aplicacao/dto/<modulo>/`. O contrato do
repositório fica em `dominio/repositorios/`, como no exemplo do professor. O
`config/composition-root.ts` e `config/modules/` conectam as implementações
concretas aos casos de uso e controllers.

O fluxo HTTP termina no controller, que chama o caso de uso e converte o
resultado em resposta HTTP. A entidade não importa Express nem banco; o caso de
uso usa a entidade e o contrato do repositório, e a implementação concreta fica
em `infra/`.

No começo, vamos percorrer esse fluxo com **planos**, porque a entidade
`Plano` já existe e esse fluxo é menos interligado que matrícula/pagamento ou
reserva/vagas. Isso é um exercício inicial, não significa que o sistema
completo será só de planos.

## 3. Decisões registradas para o primeiro fluxo

As decisões confirmadas para o primeiro fluxo são: MySQL; UUID para todos os
IDs e chaves estrangeiras; gerenciamento de planos somente pelo administrador;
nome, valor e duração em meses editáveis; plano novo inativo. As chaves que
apontam para entidades também devem usar UUID, inclusive `Matricula.planoId`.

A decisão sobre o efeito de editar um plano nas matrículas existentes fica
adiada até implementar edição. Para esta demonstração, a rota de criação não
autentica administrador; ela só aceita conexões locais e o servidor se recusa
a iniciar em produção. Não use essa configuração para publicar a API.

## 4. Etapa 1 — alinhar a entidade `Plano` ao estilo aprovado

### O que já existe

`src/dominio/entidades/Plano.ts` define:

- `id`: UUID gerado ao criar um plano;
- `nome`: texto obrigatório, aparado;
- `valor`: número finito não negativo (zero é permitido pela regra atual);
- `duracaoMeses`: inteiro positivo;
- `ativo`: estado do plano, inicialmente falso;
- `alterarNome()`, `alterarValor()`, `alterarDuracaoMeses()`, `ativar()` e
  `desativar()`.

Não duplique essas regras em controller ou caso de uso. Se o valor não pode ser
negativo, a entidade deve continuar sendo a proteção principal mesmo que HTTP
também mostre uma mensagem de validação mais amigável.

### Adequar a entidade ao estilo do exemplo

No exemplo `litera_clean`, uma entidade tem construtor privado e métodos
estáticos para criar uma entidade nova (`create`) ou reconstruí-la a partir do
banco (`fromPersistence`). Também tem `toPersistence()` para expor os dados que
o repositório precisa gravar. Para seguir esse estilo, o `Plano` deverá ser
adaptado dentro da pasta já existente `src/dominio/entidades/`; não mova a
entidade para outra camada.

Os três métodos têm propósitos distintos:

- `create(...)`: cria um plano novo e aplica validações e estado inicial;
- `fromPersistence(props)`: reconstrói um plano já existente a partir dos
  campos lidos do banco, sem gerar outro ID nem repetir efeitos de criação;
- `toPersistence()`: retorna os campos necessários para gravar a entidade.

O retorno de `toPersistence()` deve ser um objeto de dados, não uma referência
mutável ao objeto interno da entidade. Preserve assim o encapsulamento que as
entidades atuais já tentam manter.

`Plano` agora usa construtor privado, `create()`, `fromPersistence()` e
`toPersistence()`. A factory gera o UUID com `crypto.randomUUID()` e define o
estado inicial como inativo. Os tipos dos IDs e das chaves estrangeiras nas
entidades existentes foram alinhados para `string`; no MySQL, use uma
representação UUID consistente (por exemplo, `CHAR(36)`) para PKs e FKs.

### Código completo atual da entidade

O arquivo abaixo **já existe** em `src/dominio/entidades/Plano.ts`. Use-o para
entender o padrão; não crie uma segunda classe `Plano` em outra pasta:

```ts
import {
  exigirInteiro,
  exigirNaoNegativo,
  exigirPositivo,
  exigirTexto,
} from '../shared/validacoes';

export interface PlanoProps {
  nome: string;
  valor: number;
  duracaoMeses: number;
  ativo: boolean;
}

export interface PlanoPersistencia extends PlanoProps {
  id: string;
}

export class Plano {
  private props: PlanoProps;

  private constructor(public readonly id: string, props: PlanoProps) {
    exigirNaoNegativo(props.valor, 'Valor');
    exigirInteiro(props.duracaoMeses, 'Duração');
    exigirPositivo(props.duracaoMeses, 'Duração');
    this.props = { ...props, nome: exigirTexto(props.nome, 'Nome') };
  }

  static create(props: Omit<PlanoProps, 'ativo'>): Plano {
    return new Plano(globalThis.crypto.randomUUID(), { ...props, ativo: false });
  }

  static fromPersistence({ id, ...props }: PlanoPersistencia): Plano {
    return new Plano(id, props);
  }

  toPersistence(): PlanoPersistencia {
    return { id: this.id, ...this.props };
  }

  get nome() { return this.props.nome; }
  get valor() { return this.props.valor; }
  get duracaoMeses() { return this.props.duracaoMeses; }
  get ativo() { return this.props.ativo; }

  alterarNome(nome: string) {
    this.props.nome = exigirTexto(nome, 'Nome');
  }

  alterarValor(valor: number) {
    exigirNaoNegativo(valor, 'Valor');
    this.props.valor = valor;
  }

  alterarDuracaoMeses(duracaoMeses: number) {
    exigirInteiro(duracaoMeses, 'Duração');
    exigirPositivo(duracaoMeses, 'Duração');
    this.props.duracaoMeses = duracaoMeses;
  }

  desativar() { this.props.ativo = false; }
  ativar() { this.props.ativo = true; }
}
```

Leia esse código em três momentos:

1. `Plano.create({ nome, valor, duracaoMeses })` gera o UUID e inicia inativo.
2. `Plano.fromPersistence(registro)` reconstrói o objeto lido do MySQL sem
   gerar outro ID.
3. `plano.toPersistence()` devolve um objeto simples para o repositório salvar.

Exemplo de criação, que será usado pelo caso de uso mais adiante:

```ts
const plano = Plano.create({
  nome: 'Mensal',
  valor: 99.9,
  duracaoMeses: 1,
});

console.log(plano.id);     // UUID gerado
console.log(plano.ativo);  // false
```

Não passe `id` nem `ativo` para `create()`: o domínio gera o ID e aplica a regra
de estado inicial. O caso de uso não precisa repetir validações de valor,
duração ou nome.

As alterações do plano ficam limitadas aos campos confirmados. O efeito de
alterações em matrículas existentes deve ser definido antes de criar um fluxo
de edição que envolva matrículas.

O projeto agora tem testes automatizados em `tests/planos.test.ts`. Eles usam
um repositório em memória para testar entidade e casos de uso sem exigir um
MySQL ativo. Execute-os com `npm test`; isso não substitui o teste de
persistência real descrito no fim do roteiro.

## 5. Etapa 2 — definir o repositório no domínio

No padrão do professor, o contrato do repositório fica no domínio, ao lado das
entidades. Crie:

```text
src/
  dominio/
    repositorios/
      PlanoRepositorio.ts
```

O arquivo define o que os casos de uso precisam fazer com planos, sem conter
SQL nem importar MySQL, PostgreSQL ou Express. Seguindo o padrão de
`LivroRepositorio.ts`, pode começar com:

```ts
import { Plano } from '../entidades/Plano';

export interface PlanoRepositorio {
  salvar(plano: Plano): Promise<void>;
  buscarPorId(id: string): Promise<Plano | null>;
  listar(): Promise<Plano[]>;
}
```

Acrescente `atualizar()` ou `remover()` somente quando a regra e o caso de uso
correspondentes estiverem confirmados. RF07 está inconsistente e a entidade
`Plano` não tem exclusão; não inclua remoção física por suposição.

### Regra de dependência

O caso de uso da aplicação importa `Plano` e `PlanoRepositorio` do domínio. O
domínio continua sem importar aplicação, Express ou banco:

```text
aplicacao/usecase → dominio/entidades e dominio/repositorios     permitido
dominio → aplicacao ou infra                                    não permitido
```

Essa localização do contrato é específica do modelo usado em `litera_clean`;
não mova o repositório para `aplicacao/contratos/`.

## 6. Etapa 3 — criar o primeiro caso de uso

O padrão usa `aplicacao/usecase/`, com um arquivo genérico `UseCase.ts` e uma
pasta para cada módulo. Crie:

```text
src/
  aplicacao/
    dto/
      plano/
        CreatePlanoInputDTO.ts
        CreatePlanoOutputDTO.ts
    usecase/
      UseCase.ts
      plano/
        CreatePlano.ts
```

As palavras `dto`, `usecase` e o nome `CreatePlano` seguem a grafia do exemplo.
DTO significa Data Transfer Object: um formato de dados que entra ou sai da
ação; não é entidade nem tabela. O caso de uso recebe o DTO, coordena a ação e
retorna outro DTO. Ele não recebe `Request`/`Response` do Express e não monta
SQL.

### `UseCase.ts`

```ts
export interface UseCase<InputDTO, OutputDTO> {
  execute(input: InputDTO): Promise<OutputDTO>;
}
```

Esse contrato genérico deixa todos os casos de uso seguirem a mesma forma:
receber uma entrada tipada com `InputDTO`, executar uma ação e devolver uma
saída tipada com `OutputDTO`.

### DTOs de criação

`CreatePlanoInputDTO.ts`:

```ts
export type CreatePlanoInputDTO = {
  nome: string;
  valor: number;
  duracaoMeses: number;
};
```

`CreatePlanoOutputDTO.ts`:

```ts
export type CreatePlanoOutputDTO = {
  id: string;
};
```

O ID do DTO é `string`, correspondente ao UUID gerado pela entidade e ao tipo
usado nas chaves estrangeiras.

### `CreatePlano.ts`

O exemplo abaixo mostra a forma do caso de uso do professor. A factory recebe
os campos editáveis e define `ativo` como falso:

```ts
import { Plano } from '../../../dominio/entidades/Plano';
import { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';
import { CreatePlanoInputDTO } from '../../dto/plano/CreatePlanoInputDTO';
import { CreatePlanoOutputDTO } from '../../dto/plano/CreatePlanoOutputDTO';
import { UseCase } from '../UseCase';

export class CreatePlano
  implements UseCase<CreatePlanoInputDTO, CreatePlanoOutputDTO> {
  constructor(private readonly planoRepositorio: PlanoRepositorio) {}

  public async execute(
    inputDto: CreatePlanoInputDTO,
  ): Promise<CreatePlanoOutputDTO> {
    const plano = Plano.create({
      nome: inputDto.nome,
      valor: inputDto.valor,
      duracaoMeses: inputDto.duracaoMeses,
    });

    await this.planoRepositorio.salvar(plano);
    return { id: plano.id };
  }
}
```

### Lendo o exemplo

- O caso de uso implementa o tipo genérico `UseCase<InputDTO, OutputDTO>`.
- Ele importa a interface `PlanoRepositorio` do domínio, nunca uma classe
  MySQL/PostgreSQL concreta.
- `Plano.create()` guarda a criação e validação na entidade.
- O repositório grava a entidade; a implementação concreta será conectada depois.
- O resultado é um DTO de saída com apenas o ID, seguindo o estilo
  `CreateLivroOutputDTO`.

## 7. Etapa 4 — adicionar listagem sem misturar responsabilidades

Para a listagem, mantenha DTOs e caso de uso no mesmo padrão:

```text
src/aplicacao/dto/plano/ListPlanoDTO.ts
src/aplicacao/usecase/plano/ListPlano.ts
```

`ListPlanoDTO.ts` define o tipo de entrada (que pode ser `void` quando não há
filtros) e a forma da saída. `ListPlano.ts` implementa
`UseCase<ListPlanoInputDTO, ListPlanoOutputDTO>`, chama
`planoRepositorio.listar()` e monta uma saída com os campos permitidos:

Um exemplo de DTO de listagem pode ser:

```ts
export type ListPlanoInputDTO = void;

export type ListPlanoOutputDTO = {
  planos: {
    id: string;
    nome: string;
    valor: number;
    duracaoMeses: number;
    ativo: boolean;
  }[];
};
```

O caso de uso chama o repositório e apresenta somente os campos públicos:

```ts
import { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';
import {
  ListPlanoInputDTO,
  ListPlanoOutputDTO,
} from '../../dto/plano/ListPlanoDTO';
import { UseCase } from '../UseCase';

export class ListPlano implements UseCase<ListPlanoInputDTO, ListPlanoOutputDTO> {
  constructor(private readonly planoRepositorio: PlanoRepositorio) {}

  public async execute(_inputDto: ListPlanoInputDTO): Promise<ListPlanoOutputDTO> {
    const planos = await this.planoRepositorio.listar();
    return {
      planos: planos.map(plano => ({
        id: plano.id,
        nome: plano.nome,
        valor: plano.valor,
        duracaoMeses: plano.duracaoMeses,
        ativo: plano.ativo,
      })),
    };
  }
}
```

Esse exemplo é simples porque listar não tem regra adicional confirmada. Se
mais tarde houver filtro por ativo, acrescente os campos ao DTO; não coloque
SQL no caso de uso.

## 8. Etapa 5 — implementar o repositório MySQL

O banco escolhido para este projeto é MySQL. A conexão e o repositório concreto
ficam em `infra/bd/mysql/`:

```text
src/
  infra/
    bd/
      mysql/
        MysqlConexao.ts
        PlanoRepositorioMysql.ts
```

Antes de criar esses arquivos, instale os pacotes que os exemplos usam:

```bash
npm install mysql2
npm install --save-dev @types/node
```

`MysqlConexao.ts` cria um pool. As credenciais vêm do ambiente; não as grave
no código nem no Git. Defina `MYSQL_HOST`, `MYSQL_USER`, `MYSQL_PASSWORD` e
`MYSQL_DATABASE`. `MYSQL_PORT` é opcional e, se omitida, usa `3306`.

Arquivo `src/infra/bd/mysql/MysqlConexao.ts`:

```ts
import { createPool, type Pool } from 'mysql2/promise';

function exigirVariavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Defina a variável de ambiente ${nome}`);
  return valor;
}

export class MysqlConexao {
  readonly pool: Pool;

  constructor() {
    const port = Number(process.env.MYSQL_PORT ?? '3306');
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('MYSQL_PORT deve ser uma porta válida');
    }

    this.pool = createPool({
      host: exigirVariavel('MYSQL_HOST'),
      port,
      user: exigirVariavel('MYSQL_USER'),
      password: exigirVariavel('MYSQL_PASSWORD'),
      database: exigirVariavel('MYSQL_DATABASE'),
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
}
```

O adaptador implementa os métodos da interface, transforma linhas SQL em
entidades e deixa erros de conexão/SQL subirem para a camada que os trata.
Arquivo `src/infra/bd/mysql/PlanoRepositorioMysql.ts`:

```ts
import type { Pool, RowDataPacket } from 'mysql2/promise';
import { Plano } from '../../../dominio/entidades/Plano';
import type { PlanoRepositorio } from '../../../dominio/repositorios/PlanoRepositorio';

interface PlanoRow extends RowDataPacket {
  id_plano: string;
  nome: string;
  valor: string | number;
  duracao_meses: number;
  ativo: number | boolean;
}

export class PlanoRepositorioMysql implements PlanoRepositorio {
  constructor(private readonly pool: Pool) {}

  async buscarPorId(id: string): Promise<Plano | null> {
    const [rows] = await this.pool.execute<PlanoRow[]>(
      `SELECT id_plano, nome, valor, duracao_meses, ativo
       FROM PLANO
       WHERE id_plano = ?`,
      [id],
    );

    return rows[0] ? this.paraEntidade(rows[0]) : null;
  }

  async listar(): Promise<Plano[]> {
    const [rows] = await this.pool.execute<PlanoRow[]>(
      `SELECT id_plano, nome, valor, duracao_meses, ativo
       FROM PLANO
       ORDER BY nome`,
    );

    return rows.map(row => this.paraEntidade(row));
  }

  async salvar(plano: Plano): Promise<void> {
    const dados = plano.toPersistence();
    await this.pool.execute(
      `INSERT INTO PLANO (id_plano, nome, valor, duracao_meses, ativo)
       VALUES (?, ?, ?, ?, ?)`,
      [
        dados.id,
        dados.nome,
        dados.valor,
        dados.duracaoMeses,
        dados.ativo,
      ],
    );
  }

  private paraEntidade(row: PlanoRow): Plano {
    const valor = Number(row.valor);
    if (!Number.isFinite(valor)) {
      throw new Error(`Valor inválido retornado para o plano ${row.id_plano}`);
    }

    return Plano.fromPersistence({
      id: row.id_plano,
      nome: row.nome,
      valor,
      duracaoMeses: Number(row.duracao_meses),
      ativo: Number(row.ativo) === 1,
    });
  }
}
```

O schema inicial está em `database/schema.sql`. Revise a precisão monetária
exigida pelo professor antes de usar valores reais: o exemplo adota duas casas
decimais, mas a entidade ainda não limita a quantidade de casas.

Crie o banco e a tabela executando, no terminal:

```bash
mysql -u root -p < database/schema.sql
```

`CHAR(36)` armazena o UUID textual. `DECIMAL(10, 2)` evita gravar dinheiro como
`FLOAT`, mas o adaptador terá de converter o resultado do driver para o `number`
da entidade e validar a escala adotada.
As constraints `CHECK` são aplicadas por versões atuais do MySQL (8.0.16 ou
mais recentes); confirme a versão do servidor antes de depender delas.

Antes de iniciar o servidor, configure as variáveis para a conexão. Troque o
usuário e a senha pelos dados do seu MySQL; não salve uma senha real no Git:

```bash
export MYSQL_HOST=127.0.0.1
export MYSQL_PORT=3306
export MYSQL_USER=root
export MYSQL_PASSWORD='SUA_SENHA'
export MYSQL_DATABASE=academia_facil
```

Este projeto já escolheu MySQL; não crie um adaptador PostgreSQL em paralelo.

O exemplo `litera_clean` não mostra uma pasta de migrations. Não invente uma
nova pasta no `src/` para a avaliação sem confirmação; crie a tabela `PLANO`
da maneira definida pelo professor para o banco escolhido.

### Tabela `PLANO`

O diagrama existente sugere estes campos:

```text
id_plano       chave primária
nome
valor
duracao_meses
ativo
```

Use UUID (`CHAR(36)` ou a representação definida pelo professor) para a chave
primária e para as chaves estrangeiras que a referenciam. Para dinheiro, não
escolha o tipo por conveniência sem pensar em precisão: `number` do JavaScript
usa ponto flutuante, enquanto o diagrama indica decimal. Defina uma
representação consistente e teste a conversão.

## 9. Etapa 6 — expor o caso de uso pelo Express

O padrão usa Express em `infra/web/express/`. Crie controller e rota no local
correspondente:

```text
src/
  infra/
    web/
      express/
        ApiExpress.ts
        controle/
          PlanoControle.ts
        routes/
          PlanoRoutes.ts
          index.ts
```

- `ApiExpress.ts`: configura Express e middlewares e recebe o router.
- `controle/PlanoControle.ts`: lê os campos HTTP, chama os casos de uso e
  escolhe a resposta HTTP.
- `routes/PlanoRoutes.ts`: associa método/caminho às funções do controller.
- `routes/index.ts`: reúne os routers dos módulos.

Instale Express e seus tipos antes de criar esses arquivos:

```bash
npm install express
npm install --save-dev @types/express
```

Arquivo `src/infra/web/express/controle/PlanoControle.ts`:

```ts
import type { NextFunction, Request, Response } from 'express';
import type { CreatePlanoInputDTO } from '../../../../aplicacao/dto/plano/CreatePlanoInputDTO';
import { CreatePlano } from '../../../../aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../../../../aplicacao/usecase/plano/ListPlano';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export class PlanoControle {
  constructor(
    private readonly createPlano: CreatePlano,
    private readonly listPlano: ListPlano,
  ) {}

  criar = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const body: unknown = req.body;
    if (
      !isRecord(body) ||
      typeof body.nome !== 'string' ||
      typeof body.valor !== 'number' ||
      typeof body.duracaoMeses !== 'number'
    ) {
      res.status(400).json({
        erro: 'Envie nome, valor numérico e duracaoMeses numérico.',
      });
      return;
    }

    const input: CreatePlanoInputDTO = {
      nome: body.nome,
      valor: body.valor,
      duracaoMeses: body.duracaoMeses,
    };

    try {
      const resultado = await this.createPlano.execute(input);
      res.status(201).json(resultado);
    } catch (error) {
      next(error);
    }
  };

  listar = async (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const resultado = await this.listPlano.execute(undefined);
      res.status(200).json(resultado);
    } catch (error) {
      next(error);
    }
  };
}
```

O controller valida o formato do JSON e monta o DTO explicitamente. As regras
de negócio continuam na entidade. `next(error)` encaminha falhas para o
middleware de erro; não transforme erro do banco em resposta de sucesso.

Arquivo `src/infra/web/express/routes/PlanoRoutes.ts`:

```ts
import { Router } from 'express';
import { PlanoControle } from '../controle/PlanoControle';

export function criarPlanoRoutes(controle: PlanoControle): Router {
  const router = Router();
  router.post('/planos', controle.criar);
  router.get('/planos', controle.listar);
  return router;
}
```

Arquivo `src/infra/web/express/routes/index.ts`:

```ts
import { Router } from 'express';
import { PlanoControle } from '../controle/PlanoControle';
import { criarPlanoRoutes } from './PlanoRoutes';

export function criarRoutes(planoControle: PlanoControle): Router {
  const router = Router();
  router.use(criarPlanoRoutes(planoControle));
  return router;
}
```

Endpoints iniciais propostos (ainda não existentes):

| Método | Caminho | Responsabilidade |
|---|---|---|
| `POST` | `/planos` | Criar plano; responder `201` com `{ "id": "<UUID>" }` |
| `GET` | `/planos` | Chamar `ListPlano` |
| `GET` | `/planos/:id` | Consultar um plano específico, após criar o caso de uso correspondente |

O controller não deve conter a regra "duração precisa ser positiva"; essa regra
pertence a `Plano`. O controller deve verificar e traduzir o formato HTTP e
delegar a ação. A resposta também deve incluir somente os campos públicos do
plano, nunca detalhes internos do banco.

Fluxo de exemplo para `POST /planos`:

```text
JSON recebido
  → validar que corpo é objeto e campos têm formato esperado
  → PlanoControle chama CreatePlano.execute(dto)
  → entidade Plano aplica regras de domínio
  → repositório persiste
  → controller responde `201` com o UUID criado
```

Express é o framework mostrado no padrão do professor. Não copie `req.body`
diretamente para a entidade: a entrada HTTP pode conter campos extras ou valores
com tipos incorretos. O controller deve montar explicitamente o
`CreatePlanoInputDTO`.

Como o exemplo `UseCase` exige um argumento, para um DTO de listagem definido
como `void` a chamada será `listPlano.execute(undefined)`. Outra opção é criar
um DTO de entrada vazio, se esse for o padrão usado pelo professor.

Essas rotas ainda não verificam se a pessoa está autenticada como
administrador. Esta versão serve somente para demonstração local: o servidor
fica em `127.0.0.1` e recusa `NODE_ENV=production`. Antes de disponibilizar a
API a outros usuários, implemente autenticação e autorização.

## 10. Etapa 7 — compor os módulos e as dependências

o exemplo usa `config/composition-root.ts` e um arquivo por módulo. Crie:

```text
src/
  config/
    composition-root.ts
    modules/
      plano-module.ts
```

`plano-module.ts` instancia a conexão, o repositório, os casos de uso e o
controller do plano. `composition-root.ts` conecta o controller às rotas e
exporta o router. A composição é o lugar em que as classes concretas são
conhecidas.

```text
plano-module
  cria MysqlConexao e PlanoRepositorioMysql
  cria CreatePlano(repositorio)
  cria ListPlano(repositorio)
  cria PlanoControle(casosDeUso)

composition-root
  cria e exporta o router para server.ts
```

Não crie uma nova conexão dentro de cada caso de uso ou entidade. Use a
conexão configurada em `infra/bd/mysql/`, seguindo o formato do projeto de
referência.

Arquivo `src/config/modules/plano-module.ts`:

```ts
import { CreatePlano } from '../../aplicacao/usecase/plano/CreatePlano';
import { ListPlano } from '../../aplicacao/usecase/plano/ListPlano';
import { MysqlConexao } from '../../infra/bd/mysql/MysqlConexao';
import { PlanoRepositorioMysql } from '../../infra/bd/mysql/PlanoRepositorioMysql';
import { PlanoControle } from '../../infra/web/express/controle/PlanoControle';

export function criarPlanoModule(): PlanoControle {
  const conexao = new MysqlConexao();
  const repositorio = new PlanoRepositorioMysql(conexao.pool);
  const criarPlano = new CreatePlano(repositorio);
  const listarPlanos = new ListPlano(repositorio);

  return new PlanoControle(criarPlano, listarPlanos);
}
```

Arquivo `src/config/composition-root.ts`:

```ts
import { criarRoutes } from '../infra/web/express/routes';
import { criarPlanoModule } from './modules/plano-module';

const planoControle = criarPlanoModule();
export const router = criarRoutes(planoControle);
```

Cada implementação concreta é criada uma vez aqui e passada para as camadas
que precisam dela. Entidade e caso de uso não devem instanciar conexão MySQL.

## 11. Etapa 8 — iniciar o servidor

O arquivo de entrada mostrado pelo professor é `src/server.ts`, não
`src/main.ts`:

```text
src/
  server.ts
```

Ele importa o router, cria `ApiExpress` com esse router e inicia a porta,
seguindo a estrutura de `server.ts` do exemplo. A porta e a configuração devem
ser centralizadas conforme o professor orientar.

Arquivo `src/infra/web/express/ApiExpress.ts`:

```ts
import express, {
 type ErrorRequestHandler,
 type Router,
} from 'express';

export class ApiExpress {
 private readonly app = express();

 constructor(router: Router) {
   this.app.use(express.json());
   this.app.use(router);

   const tratarErro: ErrorRequestHandler = (erro, _req, res, _next) => {
     console.error(erro);
     res.status(500).json({ erro: 'Erro interno do servidor.' });
   };
   this.app.use(tratarErro);
 }

 listen(porta: number): void {
   this.app.listen(porta, '127.0.0.1');
 }
}
```

Arquivo `src/server.ts`:

```ts
import { router } from './config/composition-root';
import { ApiExpress } from './infra/web/express/ApiExpress';

const porta = Number(process.env.PORT ?? '3000');
if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
 throw new Error('PORT deve ser uma porta válida');
}

const api = new ApiExpress(router);
api.listen(porta);
console.log(`API iniciada na porta ${porta}`);
```

Para executar TypeScript no desenvolvimento e gerar JavaScript para produção,
instale as ferramentas:

```bash
npm install --save-dev typescript tsx
```

Adicione estes scripts ao objeto `scripts` já existente no `package.json`; não
apague as dependências atuais:

```json
{
 "scripts": {
   "dev": "tsx watch src/server.ts",
   "build": "tsc",
   "start": "node dist/src/server.js"
 }
}
```

Crie `tsconfig.json` na raiz:

```json
{
 "compilerOptions": {
   "target": "ES2022",
   "module": "Node16",
   "moduleResolution": "Node16",
   "rootDir": ".",
   "outDir": "dist",
   "strict": true,
   "esModuleInterop": true,
   "skipLibCheck": true,
   "types": ["node"]
 },
 "include": ["src/**/*.ts"]
}
```

Depois de preencher as variáveis MySQL no terminal, execute:

```bash
npm run build
npm run dev
```

`npm run build` deve terminar sem erros de TypeScript. `npm run dev` inicia o
servidor; teste `GET http://localhost:3000/planos` e depois envie um `POST`
com `{"nome":"Mensal","valor":99.9,"duracaoMeses":1}`. No macOS, estes comandos
fazem as duas chamadas:

```bash
curl -i http://localhost:3000/planos
curl -i -X POST http://localhost:3000/planos \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Mensal","valor":99.9,"duracaoMeses":1}'
```

O POST deve devolver status `201` e um objeto `{ "id": "<UUID>" }`. O GET deve
devolver status `200` e um objeto `{ "planos": [...] }`; cada item contém
`id`, `nome`, `valor`, `duracaoMeses` e `ativo`. Se a tabela ou o banco não
estiverem disponíveis, a API deve mostrar a falha no terminal, não responder
como se tivesse salvado.

Os testes de domínio/caso de uso estão em `tests/planos.test.ts`. Eles não
acessam o MySQL; a confirmação de criação e listagem persistidas precisa ser
feita com o banco configurado.

## 12. Depois de planos: sequência sugerida para os outros módulos

Só avance para estes módulos após concluir e entender o primeiro fluxo:

1. **Usuários/autenticação:** definir criação, login, armazenamento seguro do
   hash da senha, perfis, sessão e respostas. Não devolver `senhaHash` na API.
2. **Alunos/profissionais:** decidir se cada perfil é extensão 1:1 de usuário e
   como o banco garante essa relação.
3. **Matrículas:** confirmar estados (incluindo trancada), renovação, duração,
   regra de uma matrícula ativa e permissões.
4. **Mensalidades/pagamentos:** definir geração, competência, duplicidade,
   atualização de status e histórico.
5. **Treinos:** modelar catálogo de exercícios e divisão por dia antes de
   implementar fichas; o diagrama atual não contempla todos os requisitos.
6. **Agenda/reservas/frequência:** decidir se agenda é recorrente, ligação entre
   presença e reserva e como garantir atomicamente a última vaga.
7. **Avisos/relatórios:** definir destinatários e dados necessários; relatórios
   devem reutilizar consultas/regras claras, não lógica duplicada em controllers.

Cada módulo repete a mesma estrutura do professor:

```text
dominio/entidades/<Entidade>.ts
dominio/repositorios/<Modulo>Repositorio.ts
aplicacao/dto/<modulo>/
aplicacao/usecase/<modulo>/
infra/bd/mysql/
infra/web/express/controle/
infra/web/express/routes/
config/modules/<modulo>-module.ts
config/composition-root.ts
server.ts
```

O fluxo de implementação é: requisitos confirmados → entidade/factory →
contrato em `dominio/repositorios` → DTOs → caso de uso que implementa
`UseCase` → repositório concreto em `infra/bd` → controller/rotas Express →
composição do módulo → registro no `composition-root` → inicialização em
`server.ts`.

## 13. Regras para não se perder durante a implementação
 
- Trabalhe em uma funcionalidade pequena por vez; não crie todas as rotas e
  tabelas em lote.
- Primeiro procure se uma regra já existe em `src/dominio/`; reutilize-a em vez
  de copiá-la para controller ou banco.
- Não mude regra ambígua sem registrar a decisão.
- Não faça entidade importar framework, banco ou controller.
- Não faça controller executar SQL; ele chama casos de uso.
- Não transforme todo erro em sucesso ou em erro HTTP genérico; trate e mapeie
  os erros de forma explícita.
- Não inclua arquivos de senha/hash em respostas da API.
- Mantenha os caminhos e nomes da arquitetura `litera_clean`; não crie
  `infraestrutura/`, `apresentacao/` nem `aplicacao/contratos/`.
- Siga a organização do exemplo, mas não copie configurações ou consultas de
  outro banco. Escolha um adaptador e use o driver e o SQL desse banco.
- Não remova nem substitua código existente para seguir exemplos sem antes
  comparar a regra atual e os requisitos confirmados.
- Ao terminar cada etapa, revise o diff e valide o fluxo conforme o método
  permitido pelo professor. Se testes automatizados forem autorizados, rode-os
  antes de começar a próxima.

## 14. Checklist do primeiro fluxo

Marque cada item somente quando estiver concluído:

- [x] Definir MySQL, UUID, administrador como único perfil autorizado, campos editáveis e estado inicial inativo.
- [x] Adaptar entidades e chaves estrangeiras existentes para IDs UUID.
- [x] Adaptar `Plano` ao estilo de factory e persistência.
- [x] Criar `dominio/repositorios/PlanoRepositorio.ts`.
- [x] Criar DTOs e `aplicacao/usecase/UseCase.ts`.
- [x] Implementar `CreatePlano` e `ListPlano`.
- [x] Criar o adaptador MySQL em `infra/bd/mysql/`.
- [x] Implementar `PlanoControle` e as rotas Express.
- [x] Compor o módulo em `config/modules/plano-module.ts`.
- [x] Registrar o módulo em `config/composition-root.ts`.
- [x] Ligar router e `ApiExpress` em `server.ts`.
- [x] Criar testes automatizados de domínio e casos de uso.
- [ ] Configurar o MySQL local e executar `POST` e `GET` com persistência.
- [ ] Adicionar autenticação/autorização antes de expor a rota a outras pessoas.

O próximo passo é configurar o MySQL e conferir o fluxo persistido seguindo os
comandos acima. Antes de disponibilizar a API para outros usuários, implemente
autenticação de administrador; antes de criar edição de plano, decida como ela
afeta matrículas existentes.
