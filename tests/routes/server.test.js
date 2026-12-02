import request from "supertest";
import { app } from "../helpers/apiTestSetup.js";

describe("Rotas gerais", () => {
    test("responde na rota inicial", async () => {
        await request(app)
            .get("/")
            .expect(200)
            .expect(({ body }) =>
                expect(body).toEqual({
                    sucesso: true,
                    mensagem: "Servidor ligado.",
                    dados: null
                })
            );
    });

    test("retorna 404 no formato padrão para rota inexistente", async () => {
        await request(app)
            .get("/api/rota-inexistente")
            .expect(404)
            .expect(({ body }) =>
                expect(body).toEqual({
                    sucesso: false,
                    mensagem: "Rota não encontrada.",
                    dados: null
                })
            );
    });

    test("retorna erro padronizado para JSON malformado", async () => {
        await request(app)
            .post("/api/usuarios")
            .set("Content-Type", "application/json")
            .send('{"nome":')
            .expect(400)
            .expect(({ body }) => {
                expect(body.sucesso).toBe(false);
                expect(body.dados).toBeNull();
            });
    });
});
