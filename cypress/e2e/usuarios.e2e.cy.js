function criarUsuarioTeste() {
    const identificador = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    return {
        nome: "Usuário E2E",
        email: `cypress-e2e-${identificador}@example.com`,
        senha: "SenhaSegura123!",
        frase: "Frase original"
    };
}

describe("Fluxo E2E de usuários", () => {
    let usuario;
    let usuarioId;
    let token;

    beforeEach(() => {
        usuario = criarUsuarioTeste();
        usuarioId = null;
        token = null;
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

    it("cadastra, autentica, atualiza, consulta e exclui a própria conta", () => {
        cy.request("POST", "/api/usuarios", usuario).then(({ status, body }) => {
            usuarioId = body.dados?.item?.id ?? null;
            expect(status).to.equal(201);
            expect(usuarioId).to.be.a("number");
        });

        cy.request("POST", "/api/usuarios/login", {
            email: usuario.email,
            senha: usuario.senha
        }).then(({ status, body }) => {
            expect(status).to.equal(200);
            token = body.dados.token;
        });

        cy.then(() => {
            cy.request({
                method: "PUT",
                url: `/api/usuarios/${usuarioId}`,
                headers: { Authorization: `Bearer ${token}` },
                body: { nome: "Usuário atualizado", frase: "Nova frase" }
            }).then(({ status, body }) => {
                expect(status).to.equal(200);
                expect(body.dados.item.nome).to.equal("Usuário atualizado");
                expect(body.dados.item.frase).to.equal("Nova frase");
            });
        });

        cy.then(() => {
            cy.request("GET", `/api/usuarios/${usuarioId}`).then(({ status, body }) => {
                expect(status).to.equal(200);
                expect(body.dados.item.nome).to.equal("Usuário atualizado");
                expect(body.dados.item.frase).to.equal("Nova frase");
            });
        });

        cy.then(() => {
            const id = usuarioId;

            return cy.request({
                method: "DELETE",
                url: `/api/usuarios/${id}`,
                headers: { Authorization: `Bearer ${token}` }
            }).then(({ status, body }) => {
                expect(status).to.equal(200);
                expect(body.dados.deletado).to.equal("Usuário atualizado");
                usuarioId = null;
                return cy.request({
                    method: "GET",
                    url: `/api/usuarios/${id}`,
                    failOnStatusCode: false
                });
            }).then(({ status, body }) => {
                expect(status).to.equal(404);
                expect(body.sucesso).to.equal(false);
            });
        });
    });
});
