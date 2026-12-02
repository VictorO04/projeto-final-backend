import request from "supertest";
import { app, prismaMock, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/questoes";
const questao = {
    enunciado: "Enunciado",
    banca: "Fuvest",
    alternativaA: "A",
    alternativaB: "B",
    alternativaC: "C",
    alternativaD: "D",
    correta: "A",
    correcao: "Correção"
};

describe("Rotas de questões", () => {
    test("lista questões e busca uma questão por ID", async () => {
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
            await request(app)[metodo](rota).send(questao).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(questao)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui questão e preserva a resposta correta", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(questao)
            .expect(201)
            .expect(({ body }) => expect(body.dados.item.correta).toBe("A"));

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(questao)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });

    test("filtra questões pela banca", async () => {
        prismaMock.questao.findMany.mockClear();

        await request(app)
            .get(`${caminho}?banca=Fuvest`)
            .expect(200);

        expect(prismaMock.questao.findMany).toHaveBeenCalledWith({
            where: {
                banca: {
                    contains: "Fuvest",
                    mode: "insensitive"
                }
            }
        });
    });
});
