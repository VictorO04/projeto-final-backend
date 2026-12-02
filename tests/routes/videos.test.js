import request from "supertest";
import { app, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/videos";
const video = { titulo: "Vídeo teste", url: "https://example.com/video" };

describe("Rotas de vídeos", () => {
    test("lista vídeos e busca um vídeo por ID", async () => {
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
            await request(app)[metodo](rota).send(video).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(video)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui vídeo como administrador", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(video)
            .expect(201);

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(video)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });
});
