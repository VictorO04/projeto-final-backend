import request from "supertest";
import { app, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/filosofos";
const filosofo = { nome: "Sócrates", correnteId: 1 };

describe("Rotas de filósofos", () => {
    test("lista filósofos", async () => {
        await request(app)
            .get(caminho)
            .expect(200)
            .expect(({ body }) => {
                expect(body.sucesso).toBe(true);
                expect(body.dados).toEqual({ total: 0, itens: [] });
            });
    });

    test("busca filósofo por ID e valida ID inválido", async () => {
        await request(app)
            .get(`${caminho}/1`)
            .expect(200)
            .expect(({ body }) => expect(body.dados.item.id).toBe(1));

        await request(app)
            .get(`${caminho}/0`)
            .expect(400)
            .expect(({ body }) => expect(body.sucesso).toBe(false));
    });

    test("protege criação, atualização e exclusão para administradores", async () => {
        for (const [metodo, rota] of [
            ["post", caminho],
            ["put", `${caminho}/1`],
            ["delete", `${caminho}/1`]
        ]) {
            await request(app)[metodo](rota).send(filosofo).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(filosofo)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui com token de administrador", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(filosofo)
            .expect(201)
            .expect(({ body }) => expect(body.dados.item).toBeDefined());

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(filosofo)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });
});
