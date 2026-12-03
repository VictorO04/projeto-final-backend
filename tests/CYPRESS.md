# Testes Cypress

Os testes Cypress exercitam a API HTTP real de usuários, incluindo persistência,
autenticação e o fluxo de cadastro até exclusão. Eles precisam de um PostgreSQL
com as migrações aplicadas e de uma instância do backend em execução.

Use um banco **exclusivo para testes**; os testes criam e excluem usuários. Não
aponte o servidor para produção.

No PowerShell, configure as variáveis e aplique as migrações:

```powershell
$env:DATABASE_URL = "postgresql://usuario:senha@localhost:5432/banco_de_testes"
$env:JWT_SECRET = "segredo-local-de-testes"
npx.cmd prisma migrate deploy
```

Inicie o backend em um terminal:

```powershell
npm.cmd run dev
```

Por padrão, ele inicia em `http://localhost:3000`. Confirme que está
respondendo antes de abrir o Cypress:

```powershell
Invoke-RestMethod http://localhost:3000/
```

Em outro terminal, execute a suíte headless ou abra o Cypress:

```powershell
npm.cmd run test:cypress
npm.cmd run test:cypress:open
```

O Cypress usa o mesmo endereço padrão. Se mudar a porta do backend, configure
`PORT` no terminal do backend e `CYPRESS_BASE_URL` no terminal do Cypress com
a mesma porta. Por exemplo, para usar a porta `3001`:

```powershell
$env:PORT = "3001"
# No terminal do Cypress:
$env:CYPRESS_BASE_URL = "http://localhost:3001"
```

`npm.cmd test` continua executando os testes de integração existentes com Jest e
Supertest; `npm.cmd run test:cypress` roda os testes contra o backend e o banco reais.
