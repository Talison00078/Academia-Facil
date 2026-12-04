# Guia de arquitetura — Academia Fácil

Este documento descreve o código que existe hoje e serve como guia para você
continuar o projeto estudando Clean Architecture. A ideia é explicar as
responsabilidades e sugerir próximos passos, não afirmar que as partes
propostas já foram implementadas.

## Comece por aqui

Não tente implementar todas as camadas de uma vez. Trabalhe nesta ordem:

1. **Entenda o estado atual:** o primeiro fluxo de planos já tem entidade,
   casos de uso, repositório MySQL e rotas HTTP. Os outros módulos ainda estão
   somente no domínio.
2. **Use as decisões confirmadas para o primeiro fluxo:** MySQL, UUID,
   administrador como único perfil autorizado, nome/valor/duração editáveis e
   planos novos inativos.
3. **Estude um único módulo:** use o fluxo de `Plano` para entender cada camada.
4. **Faça cada arquivo ser revisado antes do próximo:** entidade → repositório →
   casos de uso → banco → Express → composição → servidor.
5. **Execute a primeira rota:** configure o MySQL local e teste a criação e a
   listagem de planos antes de começar outro módulo.

### O que fazer agora

Abra um terminal na pasta do projeto e confira o estado atual:

```bash
cd /Users/allysonchaves/Documents/GitHub/Academia-Facil
git status
npm install
```

As decisões iniciais já foram registradas e o código do fluxo de planos foi
criado. Siga a etapa de configuração do MySQL em
[ROTEIRO_PASSO_A_PASSO.md](./ROTEIRO_PASSO_A_PASSO.md). Esse documento explica
como cada camada funciona e como verificar o resultado.

## 1. Situação atual do projeto

O domínio está em `src/dominio/`, e o primeiro fluxo de planos também percorre
aplicação, infraestrutura e Express:

- `entidades/`: modelos de domínio da academia, com dados, validações e algumas
  regras de negócio.
- `shared/validacoes.ts`: funções de validação reutilizadas pelas entidades.

O fluxo de planos contém `POST /planos` e `GET /planos`, mas ainda depende de
MySQL local configurado para persistir e listar dados. A demonstração não tem
login: o servidor só escuta em `127.0.0.1` e se recusa a iniciar com
`NODE_ENV=production`.

Ainda faltam autenticação/autorização de administrador, validação do fluxo
persistido com um servidor MySQL local e os fluxos dos outros módulos (alunos,
matrículas, pagamentos, treinos e agenda).

Por isso, as rotas de alunos, matrículas, pagamentos e demais módulos ainda
são propostas, não funcionalidades implementadas.

## 2. Arquitetura adotada para a avaliação

O projeto seguirá a organização do exemplo `litera_clean` fornecido pelo
professor. O fluxo será:

```text
server.ts
  → infra/web/express/ApiExpress.ts
  → infra/web/express/routes/
  → infra/web/express/controle/
  → aplicacao/usecase/
  → dominio/entidades/ e dominio/repositorios/
  → infra/bd/mysql/ ou infra/bd/pg/
```

Os DTOs ficam em `aplicacao/dto/<modulo>/`; os casos de uso implementam a
interface genérica `aplicacao/usecase/UseCase.ts`; os contratos de repositório
ficam em `dominio/repositorios/`, conforme o exemplo. `config/modules/` e
`config/composition-root.ts` conectam as implementações concretas. As entidades
não importam Express nem drivers de banco.

### Organização exigida para as próximas etapas

Para a avaliação, a estrutura deve seguir o exemplo `litera_clean` fornecido
pelo professor. Isso substitui a sugestão genérica de pastas apresentada em
versões anteriores deste guia:

| Caminho do padrão | Responsabilidade |
|---|---|
| `src/dominio/entidades/` | Entidades e regras de domínio |
| `src/dominio/shared/` | Validações compartilhadas já existentes no Academia Fácil |
| `src/dominio/repositorios/` | Interfaces dos repositórios, como `LivroRepositorio` no exemplo |
| `src/aplicacao/dto/<modulo>/` | DTOs de entrada e saída de cada ação |
| `src/aplicacao/usecase/UseCase.ts` | Interface genérica comum aos casos de uso |
| `src/aplicacao/usecase/<modulo>/` | Casos de uso, como `CreateLivro` e `ListLivro` |
| `src/infra/bd/mysql/` ou `src/infra/bd/pg/` | Implementações concretas dos repositórios e conexão do banco |
| `src/infra/web/express/` | Configuração do Express, controllers (`controle/`) e rotas (`routes/`) |
| `src/config/modules/` | Composição das dependências de cada módulo |
| `src/config/composition-root.ts` | Registro/exportação dos controllers compostos |
| `src/server.ts` | Inicialização do servidor |

Esses componentes ainda não aparecem no Academia Fácil. A estrutura é o padrão
para implementar, não uma descrição dos arquivos atuais. Não crie
`infraestrutura/`, `apresentacao/` nem `aplicacao/contratos/`: essas pastas não
fazem parte do exemplo de avaliação.

O documento detalhado com a ordem de criação e exemplos está em
[ROTEIRO_PASSO_A_PASSO.md](./ROTEIRO_PASSO_A_PASSO.md).

## 3. O domínio que já existe

### Entidades de usuário e pessoas

- **`Usuario`**: dados comuns de acesso e contato — nome, e-mail, hash da senha,
  telefone e perfil (`ADMIN`, `GERENTE`, `FUNCIONARIO`, `INSTRUTOR` ou
  `ALUNO`). Valida e normaliza o e-mail, valida textos obrigatórios e permite
  alterar alguns dados. A propriedade `senhaHash` contém um hash, não deve ser
  tratada como senha em texto puro nem enviada nas respostas da API.
- **`Aluno`**: associa um `usuarioId` a CPF e data de nascimento. Valida os
  dados de texto e a data. O CPF não tem validação de dígitos verificadores
  implementada.
- **`Profissional`**: associa um `usuarioId` a CPF, cargo, tipo profissional e
  CREF. Os campos textuais obrigatórios são verificados; o CREF é apenas
  aparado com `trim()`, sem validação de formato.

`usuarioId` sugere uma associação com `Usuario`, mas a entidade não consulta
usuários nem verifica se esse ID existe. Essa verificação pertence a uma camada
que coordene persistência e regras de aplicação.

### Planos, matrículas e cobranças

- **`Plano`**: UUID, nome, valor, duração em meses e estado ativo. Um plano novo
  começa inativo; nome, valor e duração podem ser alterados. A duração deve ser
  um inteiro positivo; valor não pode ser negativo. Também pode ser
  ativado/desativado.
- **`Matricula`**: liga aluno e plano, guarda datas e estado (`ATIVA`,
  `VENCIDA`, `CANCELADA`). Verifica datas válidas e impede vencimento anterior
  à matrícula. Pode cancelar ou marcar vencida, com proteções para matrícula
  cancelada.
- **`Mensalidade`**: representa uma cobrança de uma matrícula, com competência,
  valor, vencimento e estado (`PENDENTE`, `PAGA`, `ATRASADA`, `CANCELADA`).
  Permite marcar como paga, exceto quando cancelada, e marcar como atrasada
  apenas se estiver pendente.
- **`Pagamento`**: registra mensalidade, valor, data, forma de pagamento e
  URL do comprovante. Valida valor não negativo, data e forma de pagamento.
  O comprovante é aparado, mas não tem validação de URL. A entidade não altera
  automaticamente o estado da mensalidade.

### Aulas, reservas e presença

- **`Agendamento`**: descreve uma sessão ofertada por um profissional: hora,
  dias da semana, tipo, capacidade, vagas disponíveis e estado (`ATIVO` ou
  `CANCELADO`). Valida horário, capacidade positiva, vagas não negativas e dias
  entre 0 e 6; remove dias repetidos. `reservarVaga()` diminui as vagas se o
  agendamento estiver ativo e houver vagas. `liberarVaga()` aumenta as vagas
  até a capacidade. `cancelar()` altera o estado.
- **`Reserva`**: liga um aluno a um agendamento em uma data e possui estado
  (`CONFIRMADA` ou `CANCELADA`). Valida a data e permite cancelar, mas não
  verifica disponibilidade nem ajusta as vagas do agendamento por conta
  própria.
- **`Frequencia`**: registra a presença de um aluno relacionada a uma reserva,
  com data e hora. Valida data e horário; não verifica se a reserva existe ou
  se pertence ao aluno informado.

### Treinos e avisos

- **`FichaTreino`**: associa aluno e profissional, registra data de criação e
  se está ativa. Permite ativar e desativar.
- **`ItemTreino`**: item de uma ficha, com séries, repetições e carga. Séries e
  repetições precisam ser inteiros positivos; carga não pode ficar vazia e pode
  ser alterada.
- **`Aviso`**: título, texto, destinatário e data de publicação. Valida os
  campos de texto e a data; permite editar o texto.
- **`UsuarioAviso`**: associação entre um usuário e um aviso. No código atual
  somente armazena e expõe os identificadores; não tem validações nem operações
  de leitura/visualização.

### Identificadores e estado interno

Os IDs e as chaves estrangeiras das entidades agora usam `string` para
representar UUID. `Plano.create()` gera o ID com `crypto.randomUUID()`; as
demais entidades ainda recebem seu ID no construtor, portanto os futuros casos
de uso ou adaptadores deverão fornecer UUIDs válidos ao criá-las.

Em várias entidades, os dados ficam em `private props`, são lidos por getters e
alterados por métodos de domínio. Assim, por exemplo, a alteração de valor de
um plano pode validar o novo valor antes de guardá-lo. Nem todos os campos têm
métodos de alteração; isso pode ser uma decisão de regra de negócio, não
necessariamente algo a adicionar automaticamente.

As datas usam `copiarData()` ao entrar ou sair de algumas entidades para evitar
que código externo modifique acidentalmente o mesmo objeto `Date`. Mantenha esse
cuidado se adicionar campos mutáveis semelhantes.

## 4. Validações compartilhadas

`src/dominio/shared/validacoes.ts` oferece funções pequenas usadas pelo
domínio:

| Função | O que verifica ou retorna |
|---|---|
| `exigirTexto` | Rejeita texto vazio após `trim()` e retorna o texto aparado |
| `exigirPositivo` | Exige número finito maior que zero |
| `exigirNaoNegativo` | Exige número finito maior ou igual a zero |
| `exigirInteiro` | Exige número inteiro |
| `exigirData` | Exige um objeto `Date` válido |
| `exigirHorario` | Exige o formato de 24 horas `HH:mm` |
| `exigirEmail` | Aparar, converter para minúsculas e verificar formato básico |
| `copiarData` | Retorna uma nova instância com o mesmo instante |

Essas funções são verificações locais, não substituem regras que exigem
consultar outros dados. Por exemplo, validar que `alunoId` é um inteiro
positivo não prova que o aluno exista. E-mail está sendo verificado por um
formato simples, não por confirmação de propriedade.

## 5. Rotas: proposta, não implementada

Não existe servidor/roteador no código atual. Abaixo está uma sugestão REST para
quando a camada HTTP for criada. Os caminhos podem mudar conforme os requisitos
do projeto.

| Método e caminho sugeridos | Ação futura |
|---|---|
| `POST /alunos` | Cadastrar usuário e perfil de aluno; definir como coordenar as duas gravações |
| `GET /alunos` | Listar alunos, idealmente com paginação e filtros |
| `GET /alunos/:id` | Consultar um aluno |
| `PATCH /alunos/:id` | Alterar dados permitidos do aluno/usuário |
| `POST /profissionais` | Cadastrar usuário profissional e seus dados |
| `GET /profissionais` | Listar profissionais |
| `POST /planos` | Criar um plano |
| `GET /planos` | Listar planos; definir se inclui planos inativos |
| `PATCH /planos/:id` | Alterar dados permitidos ou ativar/desativar |
| `POST /matriculas` | Matricular aluno em plano |
| `GET /alunos/:alunoId/matriculas` | Consultar matrículas de um aluno |
| `POST /matriculas/:id/cancelamento` | Cancelar matrícula usando a regra da entidade |
| `POST /matriculas/:id/mensalidades` | Criar cobrança(s), após decidir a regra de geração |
| `GET /matriculas/:id/mensalidades` | Consultar cobranças da matrícula |
| `POST /mensalidades/:id/pagamentos` | Registrar pagamento e definir como atualizar a mensalidade |
| `POST /agendamentos` | Criar uma sessão de atividade |
| `GET /agendamentos` | Consultar sessões, com filtros por data, profissional ou atividade |
| `POST /agendamentos/:id/reservas` | Reservar vaga para aluno |
| `DELETE /reservas/:id` | Cancelar reserva e, conforme regra aprovada, devolver vaga |
| `POST /reservas/:id/frequencias` | Registrar presença |
| `POST /alunos/:alunoId/fichas-treino` | Criar ficha para aluno |
| `POST /fichas-treino/:id/itens` | Adicionar exercício/item à ficha |
| `GET /alunos/:alunoId/fichas-treino` | Consultar fichas do aluno |
| `POST /avisos` | Publicar aviso |
| `GET /avisos` | Listar avisos visíveis para o usuário autenticado |

`POST /.../cancelamento` torna a intenção explícita e pode ser mais adequado que
um `DELETE` quando cancelar não significa apagar o histórico. O importante é
definir uma convenção e mantê-la. A lista não define autenticação, autorização,
formato de resposta ou persistência.

## 6. Como uma rota deverá chegar ao domínio

Exemplo conceitual: reservar uma vaga em um agendamento.

1. **Rota HTTP** recebe `POST /agendamentos/:id/reservas` e extrai os dados da
   requisição. A rota não deve conter a regra de capacidade.
2. **Controller** converte HTTP para uma entrada da aplicação e converte o
   resultado/erro da aplicação para uma resposta HTTP.
3. **Caso de uso `ReservarVaga`** carrega o agendamento e o aluno por contratos
   de repositório, confirma as condições que dependem de outros registros,
   executa a operação e solicita a persistência.
4. **Entidade `Agendamento`** aplica a regra local de estado e vagas por meio
   de `reservarVaga()`.
5. **Repositórios concretos** leem e gravam os dados no banco, sem serem
   importados pelas entidades.

Esse fluxo evidencia uma lacuna atual: `Reserva` e `Agendamento` são entidades
separadas e nenhuma delas coordena atomicamente criar uma reserva e reduzir as
vagas. O caso de uso deverá cuidar disso, inclusive definir o que acontece se
uma das gravações falhar ou duas pessoas reservarem a última vaga ao mesmo
tempo. Não resolva concorrência somente com uma verificação feita antes da
gravação.

### Erros e respostas HTTP

As entidades hoje lançam `Error` com mensagens. Quando a camada HTTP existir,
evite transformar todo erro indistintamente em `500` ou expor detalhes internos.
Defina uma conversão explícita, por exemplo: dados inválidos → `400` ou `422`,
registro inexistente → `404`, conflito de estado/vaga → `409`, falha inesperada
→ `500`. Essa tabela é uma convenção proposta; escolha uma política coerente e
teste-a.

## 7. Próximos passos para implementar você mesmo

1. **Confirmar regras dos próximos módulos.** Defina regras ainda abertas:
   CPF/CREF, cancelamento e reembolso, validade de reservas, geração de
   mensalidades, permissões por perfil e limites de consulta.
2. **Alinhar as próximas entidades ao exemplo.** Preserve as regras existentes
   e siga o padrão de factories e mapeamento de persistência usado em `Plano`.
3. **Definir o repositório de cada módulo no domínio.** Crie o contrato em
   `src/dominio/repositorios/`, seguindo o formato de `PlanoRepositorio`.
4. **Criar DTOs e casos de uso para o módulo escolhido.** Coloque DTOs em
   `src/aplicacao/dto/<modulo>/` e casos de uso em
   `src/aplicacao/usecase/<modulo>/`, implementando `UseCase`.
5. **Implementar o banco.** Use MySQL em `src/infra/bd/mysql/`, mantendo o
   mapeamento entre registros e entidades fora do domínio.
6. **Adicionar HTTP com Express.** Crie controllers em
   `src/infra/web/express/controle/` e rotas em
   `src/infra/web/express/routes/`. Não passe diretamente o corpo HTTP para a
   entidade nem devolva `senhaHash`.
7. **Compor e iniciar.** Conecte as dependências em `src/config/modules/` e
   `src/config/composition-root.ts`; inicialize a aplicação em `src/server.ts`.
8. **Tratar segurança e observabilidade.** Autentique usuários, autorize cada
   operação por perfil, proteja credenciais, valide entradas e registre erros
   sem incluir senhas ou dados sensíveis nos logs.
9. **Validar o fluxo completo.** Rode `npm test` e `npm run build`; depois
    configure MySQL e verifique a persistência da rota. A rota de planos ainda
    não tem autenticação; não a disponibilize a outros usuários antes de
    implementar autorização de administrador.

Estrutura de referência:

```text
src/
  aplicacao/
    dto/
    usecase/
      UseCase.ts
  config/
    composition-root.ts
    modules/
  dominio/
    entidades/
    repositorios/
  infra/
    bd/
      mysql/ ou pg/
    web/
      express/
        controle/
        routes/
        ApiExpress.ts
  server.ts
```

Crie apenas os arquivos do módulo que estiver sendo implementado, mantendo-os
nos caminhos da referência. Não é necessário criar todos os diretórios vazios.

## 8. Perguntas para revisar cada funcionalidade

- A regra pertence ao domínio ou depende de HTTP/banco?
- A entidade consegue manter seus próprios invariantes?
- O caso de uso coordena alterações em mais de uma entidade?
- O repositório é uma dependência abstrata da aplicação?
- A resposta HTTP expõe somente os campos necessários?
- Usuário autenticado tem permissão para executar a ação?
- O teste cobre também estados inválidos e falhas de persistência?

Use este guia como referência de requisitos e o
[roteiro passo a passo](./ROTEIRO_PASSO_A_PASSO.md) para implementar conforme o
padrão exigido. Atualize-os quando rotas, casos de uso, banco e demais
componentes forem realmente adicionados ao repositório.

## 9. Requisitos do projeto recebidos

Além do código, foram analisados o documento de requisitos `academia facil.docx`
e o diagrama de banco de dados `Academia Fácil – Diagrama do banco de dados`.
Esta seção registra o que esses materiais descrevem; os requisitos ainda não
estão todos implementados no código.

### Objetivo, usuários e escopo

O Academia Fácil é descrito como uma aplicação web para centralizar a gestão
administrativa e pedagógica da academia, acessível pelo navegador em computador
e celular. A primeira versão é descrita como independente de outros sistemas,
mas o documento também cita envio de e-mail para recuperação de senha e envio
de comprovantes como dependência. Vale confirmar se esses serviços entram na
primeira versão.

Os perfis citados nos requisitos são administrador, gerente, funcionário,
instrutor e aluno. O escopo inclui cadastro e autenticação, planos e matrículas,
mensalidades e pagamentos, treinos e avaliações físicas, agendamentos,
frequência, avisos e relatórios.

Ficam fora do escopo descrito: catraca/biometria, emissão de nota fiscal e
contabilidade completa, loja/estoque e folha de pagamento. Os requisitos também
supõem que cada aluno tenha no máximo uma matrícula ativa por vez.

### Requisitos funcionais registrados

| ID(s) | Funcionalidade | Prioridade indicada |
|---|---|---|
| RF01–RF03 | Cadastro/login de usuários e permissões por perfil | Alta |
| RF04–RF05 | Cadastro de profissionais e alunos | Alta (RF04); RF05 não aparece na tabela principal, mas é referenciado em outras seções |
| RF06–RF07 | Gestão de planos e requisito descrito como exclusão | Alta para RF06; RF07 está inconsistente no documento |
| RF08–RF10 | Criar, trancar e renovar matrícula | Alta |
| RF11–RF14 | Gerar mensalidades, registrar pagamento, controlar inadimplência e emitir comprovante | Média para RF11 e RF14; alta para RF12 e RF13 |
| RF15–RF19 | Catálogo de exercícios, criar/editar/excluir ficha e consulta pelo aluno | Média para RF15; alta para RF16–RF19 |
| RF20–RF21 | Agendar, remarcar, cancelar e consultar atividades/avaliações | Média |
| RF22–RF24 | Avisos, controle de vagas e registro de frequência | Média para RF22 e RF24; baixa para RF23 |
| RF25 | Relatórios de matrículas, receitas e inadimplência por período | Média |

A tabela original contém inconsistências de redação e rastreabilidade: RF07
tem título de exclusão de matrícula, mas sua descrição fala em excluir planos;
RF05 não consta na tabela principal, embora seja citado como cadastro de aluno
em outras seções; e algumas linhas de RF06–RF10 parecem ter texto mesclado.
Confirme o comportamento esperado antes de transformar esses itens em regras
de domínio ou endpoints.

As histórias de usuário estão listadas para os módulos, mas o documento detalha
principalmente cadastro e login. Para as demais histórias, ainda será necessário
definir atores, pré-condições, fluxo principal, exceções e pós-condições.

### Requisitos de interface registrados

O documento de requisitos também descreve orientações para as telas: mostrar
somente as ações permitidas ao perfil, validar dados com mensagens claras e
preservar o que já foi preenchido em caso de erro. O cadastro menciona CPF,
telefone com DDD, data de nascimento, senha de pelo menos oito caracteres com
letras e números, termo de adesão, PAR-Q e consentimento. A tela de login deve
usar mensagem genérica para credenciais inválidas. Ações destrutivas devem pedir
confirmação.

As histórias de login acrescentam duas regras: bloquear novas tentativas por
duas horas depois de três falhas e expirar a sessão após 30 minutos de
inatividade. Esses comportamentos ainda não estão implementados.

## 10. Modelo de dados do diagrama

O diagrama apresenta 14 tabelas. Abaixo estão seus propósitos e as relações
indicadas. O diagrama é uma proposta de persistência; não é uma implementação
de banco já conectada ao projeto.

| Tabela | Dados principais | Relações indicadas |
|---|---|---|
| `USUARIO` | Nome, e-mail, senha, telefone e perfil | Um usuário pode estar associado a um aluno ou profissional; pode se relacionar com avisos via `USUARIO_AVISO` |
| `ALUNO` | Usuário, CPF e nascimento | Um aluno pode ter matrículas, fichas, reservas e frequências |
| `PROFISSIONAL` | Usuário, CPF, cargo, tipo e CREF | Um profissional pode elaborar fichas e conduzir agendamentos |
| `PLANO` | Nome, valor, duração e ativo | Um plano pode ser usado por várias matrículas |
| `MATRICULA` | Aluno, plano, datas e status | Uma matrícula pode gerar mensalidades |
| `MENSALIDADE` | Matrícula, competência, valor, vencimento e status | O diagrama mostra uma mensalidade associada a zero ou um pagamento |
| `PAGAMENTO` | Mensalidade, valor, data, forma e comprovante | Refere-se a uma mensalidade |
| `AGENDAMENTO` | Profissional, data/hora, tipo, status, vagas e capacidade | Um agendamento pode receber reservas |
| `RESERVA` | Agendamento, aluno, data e status | Cada reserva associa um aluno a um agendamento |
| `FREQUENCIA` | Aluno, data e hora | No diagrama, relaciona-se ao aluno; não há FK para reserva |
| `FICHA_TREINO` | Aluno, profissional, criação e ativa | Uma ficha contém itens de treino |
| `ITEM_TREINO` | Ficha, séries, repetições e carga | Cada item pertence a uma ficha |
| `AVISO` | Título, texto, destinatário e publicação | Pode ser associado a usuários via `USUARIO_AVISO` |
| `USUARIO_AVISO` | Associação entre usuário e aviso | Implementa a relação muitos-para-muitos entre usuários e avisos |

O diagrama indica as seguintes cardinalidades: usuário–aluno e
usuário–profissional como 1:1; aluno–matrícula, plano–matrícula,
matrícula–mensalidade, aluno/profissional–ficha, ficha–item,
profissional–agendamento, agendamento–reserva e aluno–reserva como 1:N;
usuário–aviso como N:N através de `USUARIO_AVISO`; e mensalidade–pagamento como
1:1 opcional. A cardinalidade precisa ser garantida por constraints no banco,
não apenas por tipos TypeScript. Por exemplo, relações 1:1 normalmente exigem
uma restrição `UNIQUE` na FK correspondente.

O diagrama chama as colunas de senha de `senha`; no código de domínio, o nome é
`senhaHash`. O requisito diz para armazenar senha com hash e salt. O banco deve
guardar apenas o hash (com os metadados necessários ao algoritmo), nunca a
senha em texto puro; respostas da API também não devem devolver esse campo.

## 11. Diferenças entre requisitos, diagrama e código

Use esta lista para decidir o modelo antes de criar migrações ou rotas. São
divergências observadas, não mudanças que já foram aplicadas:

1. **Agendamento:** o diagrama guarda `data_hora` (um instante), enquanto a
   entidade atual guarda `hora` e `diasSemana` (um horário recorrente). O RF20
   descreve data e horário de uma atividade/avaliação. Decida se o modelo
   representa sessões únicas, uma agenda semanal recorrente, ou ambos (por
   exemplo, uma definição recorrente e ocorrências individuais).
2. **Frequência:** a entidade `Frequencia` recebe `reservaId`; a tabela do
   diagrama não tem essa coluna nem uma relação com `RESERVA`. Defina se uma
   presença sempre é consequência de uma reserva ou se check-in pode acontecer
   sem reserva. Se for sempre ligada, modele a FK e valide a regra no caso de
   uso.
3. **Treinos:** RF15 pede catálogo de exercícios, mas não há tabela/entidade
   `EXERCICIO`; `ITEM_TREINO` não identifica exercício, apenas ficha, séries,
   repetições e carga. RF19 pede organização por dia de treino, mas não há um
   campo de dia/divisão. RF16–RF18 também exigem editar e excluir fichas; a
   entidade atual só ativa/desativa a ficha.
4. **Avaliações físicas:** aparecem no escopo e nos requisitos de agendamento,
   mas não há tabela ou entidade para armazenar medidas/resultado da avaliação.
5. **Matrícula trancada:** RF09 e RF10 descrevem trancar e renovar. A entidade
   `Matricula` só permite `ATIVA`, `VENCIDA` e `CANCELADA`, sem estado
   `TRANCADA` nem períodos de trancamento. Também não está descrito como o
   trancamento afeta vencimento, cobranças ou acesso ao treino.
6. **Pagamento único:** o RF12 proíbe registrar duas vezes a mesma mensalidade
   e o diagrama indica 1:1, mas a FK no banco, sozinha, não impede duplicidade.
   Defina uma constraint única e trate tentativas concorrentes. A entidade
   `Pagamento` não altera automaticamente o status de `Mensalidade`; um caso de
   uso deverá coordenar essa transição.
7. **Relações 1:1:** o diagrama indica um aluno e/ou profissional por usuário,
   mas as FKs em `ALUNO` e `PROFISSIONAL` precisam ser únicas para impor 1:1.
   Confirme também se um mesmo usuário pode ser aluno e profissional.
8. **Avisos:** `Aviso.destinatario` guarda uma descrição de destinatário,
   enquanto `USUARIO_AVISO` associa avisos a usuários. Defina se o destinatário
   é um perfil/grupo, uma lista de usuários, ou ambos; especifique como a lista
   é materializada e se haverá estado de leitura.
9. **Outras regras sem garantia atual:** o requisito limita a uma matrícula
   ativa por aluno; a entidade não consulta outras matrículas. O agendamento
   e a reserva não são coordenados atomicamente no domínio atual. Regras de
   unicidade, existência de FKs e concorrência devem ser protegidas pelo caso
   de uso e pelo banco.
10. **Perfil de acesso:** `Usuario` aceita `GERENTE`, mas os perfis variam entre
    seções dos requisitos (algumas citam gerente, outras listam apenas
    administrador, funcionário, instrutor e aluno). Consolide os perfis e a
    matriz de permissões antes de implementar autorização.

## 12. Próxima etapa recomendada com base nos materiais

Não é necessário criar todas as rotas primeiro nem construir todo o banco de
uma vez. Primeiro resolva as decisões do modelo que impactam os dados e escolha
uma funcionalidade pequena para percorrer todas as camadas.

Um bom exercício inicial é **gestão de planos**, pois `Plano` já existe e evita
começar pelos fluxos mais interligados de matrículas, pagamentos ou reservas:

1. Implementar as regras confirmadas de criar, listar, editar, ativar e
   desativar planos; a autorização é exclusiva do administrador.
2. Criar testes unitários para as regras da entidade `Plano`.
3. Definir o caso de uso (por exemplo, criar plano) e o contrato de repositório
   que ele precisa.
4. Implementar um adaptador de persistência e suas constraints para os dados
   definidos no diagrama.
5. Só então expor o caso de uso por controller/rota e testar o fluxo HTTP.

Depois, evolua para matrícula e mensalidades, resolvendo primeiro trancamento,
renovação, geração de cobranças e a regra de uma matrícula ativa por aluno. A
proposta de endpoints da seção 5 continua sendo apenas uma sugestão e precisa
ser ajustada aos requisitos confirmados.

### Decisões a confirmar antes de ampliar o modelo

- Agendamentos são ocorrências únicas, recorrências semanais ou ambos?
- Frequência depende obrigatoriamente de uma reserva?
- Uma avaliação física precisa de uma entidade própria? Quais dados são
  realmente necessários e quem pode visualizá-los?
- O que significa trancar uma matrícula e como isso afeta vencimento e cobranças?
- Avisos são direcionados por perfil, por usuário ou por ambos?
- Usuário pode ter simultaneamente perfil de aluno e profissional?
- Quais papéis podem criar/alterar planos, matrículas, treinos e pagamentos?
- Como a versão inicial atende envio de e-mail e geração de comprovante PDF?

Até essas decisões serem tomadas, mantenha explícitas as diferenças entre
requisito, diagrama e implementação. Quando uma regra for confirmada, atualize
primeiro este guia e os testes; depois ajuste entidade, caso de uso, banco e API.
