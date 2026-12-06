import request from "supertest";
import { app } from "../helpers/apiTestSetup.js";

describe("Rotas gerais", () => {
    test("responde na rota inicial", async () => {
        await request(app)
            .get("/")
            .expect(200)
            .expect(({ body }) => expect(body).toEqual({ status: "ok" }));
    });

    test("serve a interface Swagger", async () => {
        await request(app)
            .get("/api-docs/")
            .expect(200)
            .expect("Content-Type", /html/)
            .expect("Content-Security-Policy", /unsafe-inline/)
            .expect(({ text }) => expect(text).toContain("swagger-ui"));
    });

    test("serve a especificação OpenAPI com todas as rotas", async () => {
        await request(app)
            .get("/api-docs.json")
            .expect(200)
            .expect(({ body }) => {
                expect(body.paths).toEqual(expect.objectContaining({
                    "/api/usuarios/login": expect.any(Object),
                    "/api/filosofos": expect.any(Object),
                    "/api/carreiras-estagios/{id}": expect.any(Object)
                }));
                expect(body.components.securitySchemes.BearerAuth.scheme).toBe("bearer");
                expect(body.paths["/api/filosofos"].post.security).toEqual([{ BearerAuth: [] }]);
                expect(body.paths["/api/usuarios/{id}"].put.security).toEqual([{ BearerAuth: [] }]);
            });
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
