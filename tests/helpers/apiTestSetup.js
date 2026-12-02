import { jest } from "@jest/globals";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

process.env.JWT_SECRET = "test-secret";

export const senhaLogin = "SenhaSegura123!";
export const contaTeste = {
    id: 7,
    nome: "Usuário de teste",
    email: "teste@example.com",
    senha: bcrypt.hashSync(senhaLogin, 10),
    frase: "Uma frase de teste",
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

export const prismaMock = {
    filosofo: criarDelegate({ nome: "Platão", correnteId: 1 }),
    obra: criarDelegate({ titulo: "A República", filosofoId: 1 }),
    noticia: criarDelegate({ titulo: "Notícia de teste" }),
    correnteFilosofica: criarDelegate({ nome: "Platonismo" }),
    video: criarDelegate({ titulo: "Vídeo de teste", url: "https://example.com/video" }),
    questao: criarDelegate({ enunciado: "Questão de teste" }),
    carreiraEstagio: criarDelegate({
        titulo: "Estágio em desenvolvimento",
        tipo: "ESTAGIO",
        descricao: "Oportunidade para estudantes.",
        curso: "Desenvolvimento de Sistemas",
        empresa: "SENAI Valinhos",
        link: "https://example.com/estagio"
    }),
    usuario: criarDelegate(contaTeste)
};

const findUsuarioPorEmail = prismaMock.usuario.findUnique;
prismaMock.usuario.findUnique = jest.fn(async ({ where, select }) => {
    if (where.email !== undefined) {
        return where.email === contaTeste.email ? contaTeste : null;
    }

    return findUsuarioPorEmail({ where, select });
});

await jest.unstable_mockModule("../../src/lib/prisma.js", () => ({
    default: prismaMock,
    prisma: prismaMock
}));

export const { default: app } = await import("../../src/server.js");
export const tokenAdmin = jwt.sign({ id: 1, role: "ADMIN" }, process.env.JWT_SECRET);
export const tokenUsuario = jwt.sign({ id: 7, role: "USER" }, process.env.JWT_SECRET);
