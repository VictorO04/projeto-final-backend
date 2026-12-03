const senhaTeste = "SenhaSegura123!";

function criarUsuarioTeste() {
    const identificador = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    return {
        nome: "Usuário Cypress",
        email: `cypress-${identificador}@example.com`,
        senha: senhaTeste,
        frase: "Testado pela integração"
    };
}

describe("Integração da API de usuários", () => {
    let usuario;
    let usuarioId;

    beforeEach(() => {
        usuario = criarUsuarioTeste();
        usuarioId = null;
    });

    afterEach(() => {
        if (!usuarioId) return;

        return cy.request({
            method: "POST",
            url: "/api/usuarios/login",
            body: { email: usuario.email, senha: usuario.senha },
            failOnStatusCode: false
        }).then(({ status, body }) => {
            if (status === 200) {
                return cy.request({
                    method: "DELETE",
                    url: `/api/usuarios/${usuarioId}`,
                    headers: { Authorization: `Bearer ${body.dados.token}` },
                    failOnStatusCode: false
                });
            }
        });
    });

    it("cria, consulta e autentica um usuário sem expor a senha", () => {
        cy.request("POST", "/api/usuarios", usuario).then(({ status, body }) => {
            usuarioId = body.dados?.item?.id ?? null;
            expect(status).to.equal(201);
            expect(body.sucesso).to.equal(true);
            expect(body.dados.item.email).to.equal(usuario.email);
            expect(body.dados.item.frase).to.equal(usuario.frase);
            expect(body.dados.item).not.to.have.property("senha");
        });

        cy.then(() => {
            cy.request("GET", `/api/usuarios/${usuarioId}`).then(({ status, body }) => {
                expect(status).to.equal(200);
                expect(body.dados.item.email).to.equal(usuario.email);
            });

            cy.request({
                method: "PUT",
                url: `/api/usuarios/${usuarioId}`,
                body: { nome: "Sem autenticação" },
                failOnStatusCode: false
            }).then(({ status, body }) => {
                expect(status).to.equal(401);
                expect(body.sucesso).to.equal(false);
            });

            cy.request("GET", `/api/usuarios?email=${encodeURIComponent(usuario.email)}`)
                .then(({ status, body }) => {
                    expect(status).to.equal(200);
                    expect(body.dados.itens.map(({ email }) => email)).to.include(usuario.email);
                });
        });

        cy.request("POST", "/api/usuarios/login", {
            email: usuario.email,
            senha: usuario.senha
        }).then(({ status, body }) => {
            expect(status).to.equal(200);
            expect(body.dados.token).to.be.a("string").and.not.be.empty;
            expect(body.dados.usuario.email).to.equal(usuario.email);
        });

        cy.request({
            method: "POST",
            url: "/api/usuarios",
            body: usuario,
            failOnStatusCode: false
        }).then(({ status, body }) => {
            expect(status).to.equal(409);
            expect(body.sucesso).to.equal(false);
        });
    });

    it("retorna erros padronizados para dados inválidos e login incorreto", () => {
        cy.request({
            method: "POST",
            url: "/api/usuarios",
            body: { nome: usuario.nome, email: usuario.email },
            failOnStatusCode: false
        }).then(({ status, body }) => {
            expect(status).to.equal(400);
            expect(body.sucesso).to.equal(false);
        });

        cy.request({
            method: "POST",
            url: "/api/usuarios/login",
            body: { email: usuario.email, senha: usuario.senha },
            failOnStatusCode: false
        }).then(({ status, body }) => {
            expect(status).to.equal(401);
            expect(body.sucesso).to.equal(false);
        });

        cy.request({
            method: "GET",
            url: "/api/usuarios/0",
            failOnStatusCode: false
        }).then(({ status, body }) => {
            expect(status).to.equal(400);
            expect(body.sucesso).to.equal(false);
        });
    });
});
