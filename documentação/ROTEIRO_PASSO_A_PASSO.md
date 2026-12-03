# Roteiro passo a passo para continuar o Academia Fácil

Este roteiro transforma o estado atual do projeto e os materiais recebidos em
uma sequência de trabalho. Ele foi escrito para você implementar e entender
uma etapa por vez. **Não significa que as pastas, exemplos ou funcionalidades
descritos abaixo já existam no código.**

Leia uma etapa, implemente-a, teste-a e só então avance. Não crie todos os
diretórios vazios de uma vez.

## Como seguir este roteiro sem se perder

### Resultado esperado

Ao final do roteiro inicial, o projeto deverá aceitar `POST /planos` e
`GET /planos`, criar um plano no banco escolhido e devolver os dados pela API.
Os demais módulos devem ser feitos somente depois que esse fluxo estiver
funcionando.

### Ordem correta

| Ordem | O que fazer | Como saber que terminou |
|---|---|---|
| 1 | Confirmar banco, ID e regras de plano | Todas as decisões estão anotadas |
| 2 | Ajustar a entidade `Plano` | Factory e persistência foram definidas |
| 3 | Criar `PlanoRepositorio` | Os métodos necessários estão declarados |
| 4 | Criar DTOs e casos de uso | `CreatePlano` e `ListPlano` foram implementados |
| 5 | Implementar o banco escolhido | Consegue salvar e buscar um plano |
| 6 | Criar controller e rotas | `POST` e `GET` chegam aos casos de uso |
| 7 | Montar a composição | As classes concretas são conectadas |
| 8 | Iniciar o servidor | A API responde a uma chamada real |

### Primeira sessão de trabalho

Execute somente estes passos agora:

```bash
cd /Users/allysonchaves/Documents/GitHub/Academia-Facil
git status
npm install
```

Em seguida, confirme estas respostas antes de editar o código:

1. Qual banco será usado: MySQL ou PostgreSQL?
2. Os IDs serão números inteiros ou UUID?
3. Quem poderá criar, editar e desativar planos?
4. Quais campos podem ser editados?
5. Um plano novo começa ativo ou inativo?

Quando as cinco respostas estiverem decididas, volte à **Etapa 1** deste
documento. Não pule diretamente para Express, banco ou servidor: esses passos
dependem das decisões anteriores.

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
      mysql/                  # ou pg/, conforme o banco escolhido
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

As entidades já guardam dados e algumas regras locais. Por exemplo,
`Plano` valida nome, valor e duração, e sabe ativar/desativar-se. Ainda não há
casos de uso, repositórios, banco conectado, servidor HTTP, controllers ou
testes configurados. O `package.json` também ainda não define scripts, um
framework HTTP ou um banco.

Os documentos de requisitos descrevem o produto esperado; o diagrama descreve
uma proposta de banco. Nenhum dos dois, sozinho, implementa essas funções. O
guia de arquitetura em `documentação/README.md` lista divergências que precisam
ser confirmadas antes de abordar matrículas, treinos, agenda e frequência.

## 2. Como as camadas vão conversar

O fluxo geral que vamos construir é:

```text
src/server.ts
  → infra/web/express/ApiExpress.ts
  → infra/web/express/routes/
  → infra/web/express/controle/
  → aplicacao/usecase/<modulo>/
  → dominio/entidades/ e dominio/repositorios/
  → infra/bd/mysql/ ou infra/bd/pg/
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

## 3. Antes de escrever funcionalidades: registrar as decisões pendentes

O projeto do professor mostra TypeScript, Express, `ApiExpress`,
`composition-root.ts`, módulos de composição e adaptadores MySQL/PostgreSQL.
Registre as escolhas antes de criar arquivos que dependam delas. No repositório
Academia Fácil ainda não há configuração que responda a estas perguntas:

1. **Qual banco será usado: MySQL ou PostgreSQL?** O exemplo contém pastas para
  ambos, mas o `composition-root` deve ligar cada caso de uso a uma
  implementação coerente do banco escolhido. O diagrama não determina o
  produto de banco.
2. **Qual é o padrão de ID exigido pelo professor?** `Livro` no exemplo usa
  UUID textual criado pela entidade; as entidades do Academia Fácil e o
  diagrama atual usam `number`/inteiro. Não mude todos os IDs para string nem
  mantenha números sem uma estratégia de geração aprovada.
3. **Quem pode alterar planos?** Uma regra geral diz que só o administrador
   altera valores, mas a redação de RF06 é inconsistente. Confirme se gerente
   ou funcionário podem criar/editar/desativar planos.
4. **O que significa "editar plano"?** `Plano` hoje tem método para alterar
   valor e para ativar/desativar, mas não para alterar nome ou duração. Confirme
   quais campos podem ser modificados e se alterações afetam matrículas
   existentes.
5. **Qual é o estado inicial de um plano novo?** O domínio atual recebe
   `ativo` no construtor, mas RF06 não define se um plano recém-criado começa
   ativo ou inativo. Confirme isso antes de implementar `Plano.create()`.
6. **Testes são exigidos e onde devem ficar?** O exemplo de arquitetura não
  apresenta uma pasta de testes. Não acrescente uma nova estrutura ao projeto
  sem confirmar se ela é permitida pela avaliação.

Essas perguntas não devem virar suposições escondidas no código. Anote a
decisão neste roteiro ou no documento de requisitos, incluindo quem confirmou e
qual regra foi escolhida.

## 4. Etapa 1 — alinhar a entidade `Plano` ao estilo aprovado

### O que já existe

`src/dominio/entidades/Plano.ts` define:

- `id`: identificador numérico recebido no construtor;
- `nome`: texto obrigatório, aparado;
- `valor`: número finito não negativo (zero é permitido pela regra atual);
- `duracaoMeses`: inteiro positivo;
- `ativo`: estado do plano;
- `alterarValor()`, `ativar()` e `desativar()`.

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

O `Plano` atual ainda usa um construtor público com `id: number` e não possui
esses três métodos. O exemplo do professor usa UUID textual gerado dentro de
`Livro.create()`, enquanto o diagrama do Academia Fácil mostra IDs inteiros.
Antes de mudar `Plano`, confirme se a avaliação exige copiar também o tipo e a
geração do ID, ou somente a organização e o padrão de métodos da entidade. Essa
decisão afeta todas as FKs e todas as entidades relacionadas.

Não transforme o diagrama de inteiro para UUID por conta própria. Se a decisão
for manter IDs numéricos, documente como serão gerados sem colisão e adapte a
factory e a persistência a essa regra.

Se o professor permitir testes automatizados, pergunte onde eles devem ficar:
o projeto de referência não apresenta uma pasta de testes. Não crie uma nova
estrutura de diretórios que possa ser interpretada como fora do padrão sem
confirmar.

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
  buscarPorId(id: number): Promise<Plano | null>;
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
  id: number;
};
```

O tipo `number` acima acompanha o código e o diagrama atuais, mas só deve ser
mantido depois de confirmar a decisão de ID descrita na etapa 1. Se a turma
exigir o padrão UUID de `Livro`, o tipo do DTO, entidades, FKs e banco terá de
mudar em conjunto.

### `CreatePlano.ts`

O exemplo abaixo mostra a forma do caso de uso do professor. `Plano.create()`
representa a factory estática que ainda precisa ser adicionada ao `Plano`;
`id` também depende da decisão numérica/UUID. Portanto, este trecho é um modelo
de arquitetura, não código para copiar e executar antes de resolver a etapa 1.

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
    const plano = Plano.create(
      inputDto.nome,
      inputDto.valor,
      inputDto.duracaoMeses,
    );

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
    id: number;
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

## 8. Etapa 5 — implementar o repositório do banco

O projeto do professor separa as implementações por tecnologia dentro de
`infra/bd/`. Escolha **um** banco para a primeira versão e crie a classe dentro
da pasta correspondente:

```text
src/
  infra/
    bd/
      mysql/
        MysqlConexao.ts
        PlanoRepositorioMysql.ts
      # ou:
      pg/
        PlanoRepositorioPg.ts
```

`MysqlConexao.ts` (ou uma conexão PG com o nome definido pela disciplina)
configura a conexão. `PlanoRepositorioMysql.ts`/`PlanoRepositorioPg.ts`
implementa o contrato do domínio e contém as consultas e o mapeamento entre
linhas do banco e a entidade. Ao ler, reconstrói a entidade por
`Plano.fromPersistence(...)`; ao gravar, obtém os campos por
`plano.toPersistence()`, seguindo o formato usado em `LivroRepositorioMysql`.

Exemplo apenas da assinatura:

```ts
export class PlanoRepositorioMysql implements PlanoRepositorio {
  // buscarPorId, listar e salvar usando a conexão MySQL
}
```

Não implemente MySQL e PostgreSQL ao mesmo tempo só porque o exemplo contém
duas pastas. Se ambos forem exigidos, cada implementação deve usar o driver e
a sintaxe próprios do banco; a composição de cada caso de uso deve selecionar
uma só implementação, nunca misturar repositórios de bancos diferentes.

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

Antes de criar a tabela, confirme os tipos concretos no banco escolhido. Para
dinheiro, não escolha o tipo por conveniência sem pensar em precisão: `number`
do JavaScript usa ponto flutuante, enquanto o diagrama indica decimal. Defina
uma representação consistente (por exemplo, decimal no banco com conversão
controlada ou centavos inteiros) e teste a conversão. Não altere a entidade
silenciosamente durante essa etapa.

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

Endpoints iniciais propostos (ainda não existentes):

| Método | Caminho | Responsabilidade |
|---|---|---|
| `POST` | `/planos` | Receber os dados e chamar `CreatePlano`; resposta de criação |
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
  → controller responde com status de criação e representação do plano
```

Express é o framework mostrado no padrão do professor. Não copie `req.body`
diretamente para a entidade: a entrada HTTP pode conter campos extras ou valores
com tipos incorretos. O controller deve montar explicitamente o
`CreatePlanoInputDTO`.

Como o exemplo `UseCase` exige um argumento, para um DTO de listagem definido
como `void` a chamada será `listPlano.execute(undefined)`. Outra opção é criar
um DTO de entrada vazio, se esse for o padrão usado pelo professor.

## 10. Etapa 7 — compor os módulos e as dependências

O exemplo usa `config/composition-root.ts` e um arquivo por módulo. Crie:

```text
src/
  config/
    composition-root.ts
    modules/
      plano-module.ts
```

`plano-module.ts` instancia o repositório concreto selecionado, os casos de uso
e o controller do plano. `composition-root.ts` exporta os controllers para as
rotas, como no exemplo. A composição é o lugar em que as classes concretas são
conhecidas.

```text
plano-module
  cria PlanoRepositorioMysql (ou PlanoRepositorioPg)
  cria CreatePlano(repositorio)
  cria ListPlano(repositorio)
  cria PlanoControle(casosDeUso)

composition-root
  exporta PlanoControle para PlanoRoutes
```

Não crie uma nova conexão dentro de cada caso de uso ou entidade. Use a
conexão configurada em `infra/bd/<banco>/`, seguindo o formato do projeto de
referência.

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

O projeto do professor ainda não demonstra uma estrutura de testes. Para
respeitar a avaliação, não adicione pastas de testes ao desenho principal sem
permissão; confirme essa regra com o professor.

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
infra/bd/mysql/ ou infra/bd/pg/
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

- [ ] Confirmar quem pode gerenciar planos e quais campos podem ser alterados.
- [ ] Confirmar se o padrão de IDs será inteiro ou UUID.
- [ ] Confirmar se plano novo inicia ativo ou inativo.
- [ ] Adaptar `Plano` ao estilo de factory e persistência aprovado pelo professor.
- [ ] Criar `dominio/repositorios/PlanoRepositorio.ts`.
- [ ] Criar DTOs e `aplicacao/usecase/UseCase.ts`.
- [ ] Implementar `CreatePlano` e `ListPlano`.
- [ ] Escolher MySQL ou PostgreSQL e criar o adaptador em `infra/bd/`.
- [ ] Implementar `PlanoControle` e as rotas Express.
- [ ] Compor o módulo em `config/modules/plano-module.ts`.
- [ ] Registrar o módulo em `config/composition-root.ts`.
- [ ] Ligar router e `ApiExpress` em `server.ts`.
- [ ] Confirmar com o professor se testes automatizados são exigidos e onde ficam.
- [ ] Testar `POST /planos` de ponta a ponta.

O próximo passo prático é confirmar com o professor a regra de ID (inteiro ou
UUID) e quem pode gerenciar planos. Depois implementaremos o primeiro arquivo
no caminho esperado e avançaremos somente quando você entender por que ele
existe e como verificar que está funcionando.
