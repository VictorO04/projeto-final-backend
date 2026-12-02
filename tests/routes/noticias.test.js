import request from "supertest";
import { app, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/noticias";
const noticia = {
    titulo: "Notícia teste",
    resumo: "Resumo",
    conteudoCompleto: "Conteúdo completo",
    tipo: "Filosofia",
    dataPublicacao: "2026-01-01",
    urlNoticia: "https://example.com/noticia"
};

describe("Rotas de notícias", () => {
    test("lista notícias e busca uma notícia por ID", async () => {
        await request(app)
            .get(caminho)
            .expect(200)
            .expect(({ body }) => expect(body.dados).toEqual({ total: 0, itens: [] }));

        await request(app)
            .get(`${caminho}/1`)
            .expect(200)
            .expect(({ body }) => expect(body.dados.item.id).toBe(1));
    });

    test("protege criação, atualização e exclusão para administradores", async () => {
        for (const [metodo, rota] of [
            ["post", caminho],
            ["put", `${caminho}/1`],
            ["delete", `${caminho}/1`]
        ]) {
            await request(app)[metodo](rota).send(noticia).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(noticia)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui notícia como administrador", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(noticia)
            .expect(201);

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(noticia)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });
});
