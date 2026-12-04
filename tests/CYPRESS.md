# Testes Cypress

Os testes Cypress exercitam a API HTTP real de usuários, incluindo persistência,
autenticação e o fluxo de cadastro até exclusão. Eles precisam de um PostgreSQL
com as migrações aplicadas e de uma instância do backend em execução.

Configure o arquivo `.env` na raiz do projeto com `DATABASE_URL` e `JWT_SECRET`,
como descrito no [README principal](../README.md). Use um banco **exclusivo para
testes**; os testes criam e excluem usuários. Não aponte o servidor para produção.

No Prompt de Comando (`cmd.exe`), aplique as migrações:

```cmd
npx prisma migrate deploy
```

Inicie o backend em um terminal:

```cmd
npm run dev
```

Por padrão, ele inicia em `http://localhost:3000`. Confirme que está
respondendo antes de abrir o Cypress:

```cmd
curl.exe http://localhost:3000/
```

Em outro terminal, execute a suíte headless:

```cmd
npm run test:cypress
```

Ou abra a interface do Cypress:

```cmd
npm run test:cypress:open
```

O Cypress usa o mesmo endereço padrão. Se mudar a porta do backend, configure
`PORT` no terminal do backend e `CYPRESS_BASE_URL` no terminal do Cypress com
a mesma porta. Por exemplo, para usar a porta `3001`:

```cmd
set "PORT=3001"
npm run dev
```

No terminal do Cypress:

```cmd
set "CYPRESS_BASE_URL=http://localhost:3001"
npm run test:cypress
```

`npm test` continua executando os testes de integração existentes com Jest e
Supertest; `npm run test:cypress` roda os testes contra o backend e o banco reais.
