import { jest } from "@jest/globals";
import request from "supertest";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

process.env.JWT_SECRET = "test-secret";

const senhaLogin = "SenhaSegura123!";
const contaTeste = {
    id: 7,
    nome: "Usuário de teste",
    email: "teste@example.com",
    senha: bcrypt.hashSync(senhaLogin, 10),
    role: "USER"
};

function selecionarCampos(registro, select) {
    if (!select) return registro;

    return Object.fromEntries(
        Object.entries(select)
            .filter(([, selecionado]) => selecionado)
            .map(([campo]) => [campo, registro[campo]])
    );
}

function criarDelegate(registro) {
    return {
        findMany: jest.fn(async () => []),
        findUnique: jest.fn(async ({ where, select }) => {
            if (where.id === undefined) return null;

            return selecionarCampos({ ...registro, id: where.id }, select);
        }),
        create: jest.fn(async ({ data, select }) =>
            selecionarCampos({ id: 99, ...data }, select)
        ),
        update: jest.fn(async ({ where, data, select }) =>
            selecionarCampos({ ...registro, ...data, id: where.id }, select)
        ),
        delete: jest.fn(async ({ where, select }) =>
            selecionarCampos({ ...registro, id: where.id }, select)
        )
    };
}

const prismaMock = {
    filosofo: criarDelegate({ nome: "Platão", correnteId: 1 }),
    obra: criarDelegate({ titulo: "A República", filosofoId: 1 }),
    noticia: criarDelegate({ titulo: "Notícia de teste" }),
    correnteFilosofica: criarDelegate({ nome: "Platonismo" }),
    video: criarDelegate({ titulo: "Vídeo de teste", url: "https://example.com/video" }),
    questao: criarDelegate({ enunciado: "Questão de teste" }),
    usuario: criarDelegate(contaTeste)
};

const findUsuarioPorEmail = prismaMock.usuario.findUnique;
prismaMock.usuario.findUnique = jest.fn(async ({ where, select }) => {
    if (where.email !== undefined) {
        return where.email === contaTeste.email ? contaTeste : null;
    }

    return findUsuarioPorEmail({ where, select });
});

await jest.unstable_mockModule("../src/lib/prisma.js", () => ({
    default: prismaMock,
    prisma: prismaMock
}));

const { default: app } = await import("../src/server.js");
const tokenAdmin = jwt.sign({ id: 1, role: "ADMIN" }, process.env.JWT_SECRET);
const tokenUsuario = jwt.sign({ id: 7, role: "USER" }, process.env.JWT_SECRET);

const recursos = [
    {
        caminho: "/api/filosofos",
        chave: "filosofos",
        chaveItem: "filosofo",
        registro: { nome: "Sócrates", correnteId: 1 }
    },
    {
        caminho: "/api/obras",
        chave: "obras",
        chaveItem: "obra",
        registro: {
            titulo: "A República",
            resumo: "Resumo",
            tipo: "Livro",
            urlImagem: "https://example.com/imagem.jpg",
            filosofoId: 1
        }
    },
    {
        caminho: "/api/noticias",
        chave: "noticias",
        chaveItem: "noticia",
        registro: {
            titulo: "Notícia teste",
            resumo: "Resumo",
            conteudoCompleto: "Conteúdo completo",
            tipo: "Filosofia",
            dataPublicacao: "2026-01-01",
            urlNoticia: "https://example.com/noticia"
        }
    },
    {
        caminho: "/api/correntes-filosoficas",
        chave: "correntes",
        chaveItem: "corrente",
        registro: { nome: "Estoicismo", descricao: "Descrição" }
    },
    {
        caminho: "/api/videos",
        chave: "videos",
        chaveItem: "video",
        registro: { titulo: "Vídeo teste", url: "https://example.com/video" }
    },
    {
        caminho: "/api/questoes",
        chave: "questoes",
        chaveItem: "questao",
        registro: {
            enunciado: "Enunciado",
            banca: "Fuvest",
            alternativaA: "A",
            alternativaB: "B",
            alternativaC: "C",
            alternativaD: "D",
            correta: "A",
            correcao: "Correção"
        }
    }
];

describe("API", () => {
    test("responde na rota inicial e retorna 404 para caminhos inexistentes", async () => {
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

    test("padroniza erros de validação e de JSON malformado", async () => {
        await request(app)
            .get("/api/filosofos/0")
            .expect(400)
            .expect(({ body }) => {
                expect(body.sucesso).toBe(false);
                expect(body.mensagem).toBeDefined();
                expect(body.dados).toBeNull();
            });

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

    describe.each(recursos)("$caminho", ({ caminho, chave, chaveItem, registro }) => {
        test("lista os registros", async () => {
            await request(app)
                .get(caminho)
                .expect(200)
                .expect(({ body }) => {
                    expect(body.sucesso).toBe(true);
                    expect(body.dados.total).toBe(0);
                    expect(body.dados.itens).toEqual([]);
                });
        });

        test("busca um registro por ID", async () => {
            await request(app)
                .get(`${caminho}/1`)
                .expect(200)
                .expect(({ body }) =>
                    expect(body.dados.item).toMatchObject({ id: 1 })
                );
        });

        test("exige autenticação e perfil de administrador para criar, atualizar e excluir", async () => {
            const caminhos = [
                ["post", caminho],
                ["put", `${caminho}/1`],
                ["delete", `${caminho}/1`]
            ];

            for (const [metodo, rota] of caminhos) {
                await request(app)[metodo](rota)
                    .send(registro)
                    .expect(401)
                    .expect(({ body }) => {
                        expect(body.sucesso).toBe(false);
                        expect(body.dados).toBeNull();
                    });
                await request(app)[metodo](rota)
                    .set("Authorization", `Bearer ${tokenUsuario}`)
                    .send(registro)
                    .expect(403)
                    .expect(({ body }) => expect(body.sucesso).toBe(false));
            }
        });

        test("cria, atualiza e exclui com credenciais de administrador", async () => {
            await request(app)
                .post(caminho)
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(registro)
                .expect(201)
                .expect(({ body }) => {
                    expect(body.sucesso).toBe(true);
                    expect(body.dados.item).toBeDefined();
                    if (chaveItem === "questao") {
                        expect(body.dados.item.correta).toBe("A");
                    }
                });

            await request(app)
                .put(`${caminho}/1`)
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send(registro)
                .expect(200)
                .expect(({ body }) => expect(body.sucesso).toBe(true));

            await request(app)
                .delete(`${caminho}/1`)
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .expect(200)
                .expect(({ body }) => expect(body.sucesso).toBe(true));
        });

        if (chaveItem === "obra") {
            test("cria obra sem URL de imagem e envia o ID do filósofo ao banco", async () => {
                const { urlImagem, ...obraSemImagem } = registro;

                await request(app)
                    .post(caminho)
                    .set("Authorization", `Bearer ${tokenAdmin}`)
                    .send(obraSemImagem)
                    .expect(201);

                expect(prismaMock.obra.create).toHaveBeenLastCalledWith(
                    expect.objectContaining({
                        data: expect.objectContaining({
                            urlImagem: null,
                            filosofoId: 1
                        })
                    })
                );
            });
        }

        if (chaveItem === "questao") {
            test("filtra questões pela banca sem produzir consulta Prisma inválida", async () => {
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
        }
    });

    describe("/api/usuarios", () => {
        test("lista e busca usuários", async () => {
            await request(app)
                .get("/api/usuarios")
                .expect(200)
                .expect(({ body }) => {
                    expect(body.sucesso).toBe(true);
                    expect(body.dados).toEqual({ total: 0, itens: [] });
                });
            await request(app)
                .get("/api/usuarios/1")
                .expect(200)
                .expect(({ body }) => expect(body.dados.item.id).toBe(1));
        });

        test("cadastra usuário e autentica credenciais válidas", async () => {
            await request(app)
                .post("/api/usuarios")
                .send({ nome: "Novo usuário", email: "novo@example.com", senha: senhaLogin })
                .expect(201)
                .expect(({ body }) => expect(body.dados.item.email).toBe("novo@example.com"));

            await request(app)
                .post("/api/usuarios/login")
                .send({ email: contaTeste.email, senha: senhaLogin })
                .expect(200)
                .expect(({ body }) => {
                    expect(body.dados.token).toBeDefined();
                    expect(body.dados.usuario.email).toBe(contaTeste.email);
                });

            await request(app)
                .post("/api/usuarios/login")
                .send({ email: contaTeste.email })
                .expect(400)
                .expect(({ body }) => expect(body.sucesso).toBe(false));
        });

        test("protege atualização e exclusão com perfil de administrador", async () => {
            for (const [metodo, rota] of [
                ["put", "/api/usuarios/1"],
                ["delete", "/api/usuarios/1"]
            ]) {
                await request(app)[metodo](rota)
                    .send({ nome: "Atualizado" })
                    .expect(401)
                    .expect(({ body }) => expect(body.sucesso).toBe(false));
                await request(app)[metodo](rota)
                    .set("Authorization", `Bearer ${tokenUsuario}`)
                    .send({ nome: "Atualizado" })
                    .expect(403)
                    .expect(({ body }) => expect(body.sucesso).toBe(false));
            }

            await request(app)
                .put("/api/usuarios/1")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .send({ nome: "Atualizado" })
                .expect(200)
                .expect(({ body }) => expect(body.sucesso).toBe(true));

            await request(app)
                .delete("/api/usuarios/1")
                .set("Authorization", `Bearer ${tokenAdmin}`)
                .expect(200)
                .expect(({ body }) => expect(body.sucesso).toBe(true));
        });
    });
});
