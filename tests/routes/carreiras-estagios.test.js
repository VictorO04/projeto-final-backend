import request from "supertest";
import { app, prismaMock, tokenAdmin, tokenUsuario } from "../helpers/apiTestSetup.js";

const caminho = "/api/carreiras-estagios";
const estagio = {
    titulo: "Estágio em desenvolvimento",
    tipo: "ESTAGIO",
    descricao: "Oportunidade para estudantes.",
    curso: "Desenvolvimento de Sistemas",
    empresa: "SENAI Valinhos",
    link: "https://example.com/estagio"
};

describe("Rotas de carreiras e estágios", () => {
    test("lista registros e busca um registro por ID", async () => {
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
            await request(app)[metodo](rota).send(estagio).expect(401);
            await request(app)[metodo](rota)
                .set("Authorization", `Bearer ${tokenUsuario}`)
                .send(estagio)
                .expect(403);
        }
    });

    test("cria, atualiza e exclui estágio como administrador", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(estagio)
            .expect(201);

        await request(app)
            .put(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send(estagio)
            .expect(200);

        await request(app)
            .delete(`${caminho}/1`)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .expect(200);
    });

    test("filtra por carreira e estágio", async () => {
        for (const tipo of ["ESTAGIO", "CARREIRA"]) {
            prismaMock.carreiraEstagio.findMany.mockClear();

            await request(app)
                .get(`${caminho}?tipo=${tipo.toLowerCase()}`)
                .expect(200);

            expect(prismaMock.carreiraEstagio.findMany).toHaveBeenCalledWith(
                expect.objectContaining({ where: { tipo } })
            );
        }
    });

    test("aceita carreira e normaliza o tipo", async () => {
        await request(app)
            .post(caminho)
            .set("Authorization", `Bearer ${tokenAdmin}`)
            .send({
                titulo: "Desenvolvedora de software",
                tipo: "carreira",
                descricao: "Atuação em desenvolvimento de sistemas."
            })
            .expect(201)
            .expect(({ body }) => expect(body.dados.item.tipo).toBe("CARREIRA"));
    });

    test("rejeita tipo inválido e campos obrigatórios ou opcionais inválidos", async () => {
        for (const dados of [
            { ...estagio, tipo: "OUTRO" },
            { ...estagio, titulo: "" },
            { ...estagio, descricao: "" },
            { ...estagio, curso: 123 }
        ]) {
            await request(app)
                .post(caminho)
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(dados)
                .expect(400)
                .expect(({ body }) => expect(body.sucesso).toBe(false));
        }
    });
});
