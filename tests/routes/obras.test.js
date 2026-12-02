import request from "supertest";
import { app, prismaMock, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/obras";
const obra = {
    titulo: "A República",
    resumo: "Resumo",
    tipo: "Livro",
    urlImagem: "https://example.com/imagem.jpg",
    filosofoId: 1
};

describe("Rotas de obras", () => {
    test("lista obras e busca uma obra por ID", async () => {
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
            await request(app)[metodo](rota).send(obra).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(obra)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui obra como administrador", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(obra)
            .expect(201);

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(obra)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });

    test("aceita obra sem imagem e persiste o ID do filósofo", async () => {
        const { urlImagem, ...obraSemImagem } = obra;

        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(obraSemImagem)
            .expect(201);

        expect(prismaMock.obra.create).toHaveBeenLastCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ urlImagem: null, filosofoId: 1 })
            })
        );
    });
});
