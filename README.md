# FiloDevs — API

Backend REST do FiloDevs, uma plataforma de apoio aos estudos de Filosofia. A API reúne conteúdos filosóficos e recursos para estudantes em um único serviço, com persistência em PostgreSQL.

## O que o sistema oferece

- **Filosofia:** filósofos, correntes filosóficas e obras relacionadas.
- **Conteúdo:** notícias e vídeos.
- **Estudos e oportunidades:** questões de prova, carreiras e estágios.
- **Contas:** cadastro, login e gerenciamento de usuários.

As rotas de consulta de conteúdo são públicas. Para criar, editar ou excluir conteúdo é necessário autenticar como administrador. Usuários autenticados podem alterar ou excluir a própria conta; administradores também podem gerenciar outras contas.

## Tecnologias

- Node.js com JavaScript ES Modules
- Express 5
- PostgreSQL
- Prisma ORM
- JWT para autenticação
- Jest e Supertest para testes de integração; Cypress para testes HTTP com banco real

## Rodar localmente

### Pré-requisitos

- Node.js e npm instalados
- PostgreSQL em execução e um banco criado para o projeto

### 1. Instale as dependências

Na raiz do repositório:

```cmd
npm install
```

### 2. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```dotenv
PORT=3000
DATABASE_URL="postgresql://usuario:senha@localhost:5432/nome_do_banco"
JWT_SECRET="troque-por-um-segredo-local"
```

Substitua `usuario`, `senha` e `nome_do_banco` pelos dados do seu PostgreSQL. `PORT` é opcional (o padrão é `3000`); `DATABASE_URL` e `JWT_SECRET` devem estar configurados. Não compartilhe nem versione o arquivo `.env`.

### 3. Aplique as migrações

Com o PostgreSQL ativo e o `.env` configurado, aplique as migrações existentes:

```cmd
npx prisma migrate deploy
```

### 4. Inicie o servidor

```cmd
npm run dev
```

O comando gera o cliente Prisma e inicia o servidor com recarga automática. A API ficará disponível em `http://localhost:3000` (ou na porta definida em `PORT`). Para confirmar que está no ar, acesse `http://localhost:3000/`; a resposta indica que o servidor está ligado.

## Documentação interativa (Swagger)

Com o servidor em execução, acesse `http://localhost:3000/api-docs/` para explorar e testar os endpoints da API. A especificação OpenAPI em JSON está disponível em `http://localhost:3000/api-docs.json`.

Para testar operações protegidas, faça login em `POST /api/usuarios/login`, copie o token retornado e use **Authorize** na interface Swagger. Operações de conteúdo exigem um usuário `ADMIN`; cada usuário também pode atualizar ou excluir a própria conta.

## Rotas principais

Todas as rotas abaixo usam o prefixo `/api`. Os recursos com `/:id` também oferecem operações de consulta por identificador.

| Recurso | Rota | Acesso |
| --- | --- | --- |
| Usuários | `/usuarios` | Consulta, cadastro e login públicos; alteração e exclusão exigem autenticação |
| Filósofos | `/filosofos` | Consulta pública; escrita por administrador |
| Correntes filosóficas | `/correntes-filosoficas` | Consulta pública; escrita por administrador |
| Obras | `/obras` | Consulta pública; escrita por administrador |
| Notícias | `/noticias` | Consulta pública; escrita por administrador |
| Vídeos | `/videos` | Consulta pública; escrita por administrador |
| Questões | `/questoes` | Consulta pública; escrita por administrador |
| Carreiras e estágios | `/carreiras-estagios` | Consulta pública; escrita por administrador |

O cadastro de usuário é feito com `POST /api/usuarios`; o login, com `POST /api/usuarios/login`. Para rotas protegidas, envie o token retornado no cabeçalho:

```http
Authorization: Bearer <token>
```

As requisições e respostas da API usam JSON.

## Testes

Os testes com Jest e Supertest usam mocks para o Prisma:

```cmd
npm test
```

Os testes Cypress exercitam a API e o PostgreSQL reais. Siga as instruções de [tests/CYPRESS.md](./tests/CYPRESS.md) e use um banco exclusivo para testes, pois a suíte pode criar e excluir usuários:

```cmd
npm run test:cypress
```

Para abrir a interface do Cypress:

```cmd
npm run test:cypress:open
```

## Estrutura do projeto

```text
src/
  controllers/   Regras de cada recurso
  lib/           Cliente Prisma
  middlewares/   Autenticação, autorização e erros
  models/        Acesso aos dados
  routes/        Rotas HTTP
  server.js      Configuração e inicialização do Express
prisma/
  migrations/    Migrações do banco
  schema.prisma  Modelos e relações
tests/           Testes de integração
cypress/         Testes da API com banco real
```
