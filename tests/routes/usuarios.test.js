import request from "supertest";
import {
    app,
    contaTeste,
    prismaMock,
    senhaLogin,
    tokenAdmin,
    tokenUsuario
} from "../helpers/apiTestSetup.js";

describe("Rotas de usuários", () => {
    test("lista e busca usuários incluindo a frase", async () => {
        await request(app)
            .get("/api/usuarios")
            .expect(200)
            .expect(({ body }) => {
                expect(body.dados).toEqual({ total: 0, itens: [] });
            });

        expect(prismaMock.usuario.findMany).toHaveBeenLastCalledWith(
            expect.objectContaining({
                select: expect.objectContaining({ frase: true })
            })
        );

        await request(app)
            .get("/api/usuarios/1")
            .expect(200)
            .expect(({ body }) => {
                expect(body.dados.item.id).toBe(1);
                expect(body.dados.item.frase).toBe(contaTeste.frase);
            });
    });

    test("cadastra usuário com frase opcional e faz login", async () => {
        await request(app)
            .post("/api/usuarios")
            .send({
                nome: "Novo usuário",
                email: "novo@example.com",
                senha: senhaLogin,
                frase: "  Minha frase  "
            })
            .expect(201)
            .expect(({ body }) => {
                expect(body.dados.item.email).toBe("novo@example.com");
                expect(body.dados.item.frase).toBe("Minha frase");
            });

        await request(app)
            .post("/api/usuarios")
            .send({ nome: "Sem frase", email: "semfrase@example.com", senha: senhaLogin })
            .expect(201)
            .expect(({ body }) => expect(body.dados.item.frase).toBeNull());

        await request(app)
            .post("/api/usuarios")
            .send({
                nome: "Frase inválida",
                email: "frase-invalida@example.com",
                senha: senhaLogin,
                frase: 123
            })
            .expect(400)
            .expect(({ body }) => expect(body.sucesso).toBe(false));

        await request(app)
            .post("/api/usuarios/login")
            .send({ email: contaTeste.email, senha: senhaLogin })
            .expect(200)
            .expect(({ body }) => {
                expect(body.dados.token).toBeDefined();
                expect(body.dados.usuario.email).toBe(contaTeste.email);
                expect(body.dados.usuario.frase).toBe(contaTeste.frase);
            });

        await request(app)
            .post("/api/usuarios/login")
            .send({ email: contaTeste.email })
            .expect(400)
            .expect(({ body }) => expect(body.sucesso).toBe(false));
    });

    test("protege atualização e exclusão e permite editar ou limpar a frase", async () => {
        for (const [metodo, rota] of [
            ["put", "/api/usuarios/1"],
            ["delete", "/api/usuarios/1"]
        ]) {
            await request(app)[metodo](rota)
                .send({ nome: "Atualizado" })
                .expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send({ nome: "Atualizado" })
                .expect(403);
        }

        await request(app)
            .put("/api/usuarios/1")
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({ nome: "Atualizado", frase: "  Nova frase  " })
            .expect(200)
            .expect(({ body }) => expect(body.dados.item.frase).toBe("Nova frase"));

        await request(app)
            .put("/api/usuarios/1")
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({ frase: null })
            .expect(200)
            .expect(({ body }) => expect(body.dados.item.frase).toBeNull());

        await request(app)
            .put("/api/usuarios/1")
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({ frase: 123 })
            .expect(400)
            .expect(({ body }) => expect(body.sucesso).toBe(false));

        await request(app)
            .delete("/api/usuarios/1")
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });
});
