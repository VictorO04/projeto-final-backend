import { prisma } from "../lib/prisma.js";
import AppError from "../utils/AppError.js";

export default class QuestoesModel {
    constructor(body) {
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new AppError("Corpo da requisição inválido", 400);
        }

        const { id, enunciado, banca, ano, alternativaA, alternativaB, alternativaC, alternativaD, alternativaE, correta, correcao } = body;

        this.id = id;
        this.enunciado = enunciado;
        this.banca = banca;
        this.ano = ano;
        this.alternativaA = alternativaA;
        this.alternativaB = alternativaB;
        this.alternativaC = alternativaC;
        this.alternativaD = alternativaD;
        this.alternativaE = alternativaE;
        this.correta = correta;
        this.correcao = correcao;
    }

    static buscarTodos(filtros = {}) {
        const where = {};

        if (filtros.banca) {
            where.banca = {
                contains: String(filtros.banca),
                mode: "insensitive"
            };
        }

        return prisma.questao.findMany({ where });
    }

    static async buscaPorId(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("ID precisa ser um inteiro válido", 400);
        }

        const questao = await prisma.questao.findUnique({
            where: { id }
        });

        if (!questao) {
            throw new AppError(`Questão com o ID ${id} não encontrada`, 404);
        }

        return questao;
    }

    static async deletar(id) {
        const questao = await QuestoesModel.buscaPorId(id);

        await prisma.questao.delete({
            where: { id }
        });

        return questao;
    }

    async criar() {
        if (typeof this.enunciado !== "string" || !this.enunciado.trim()) {
            throw new AppError("Enunciado é obrigatório e precisa ser um texto", 400);
        }

        if (this.banca !== undefined && this.banca !== null) {
            if (typeof this.banca !== "string" || !this.banca.trim()) {
                throw new AppError("Banca precisa ser um texto e não pode ser vazia", 400);
            }
        }

        if (this.ano !== undefined && this.ano !== null) {
            if (!Number.isInteger(this.ano)) {
                throw new AppError("Ano precisa ser um número", 400);
            }
        }

        if (typeof this.alternativaA !== "string" || !this.alternativaA.trim()) {
            throw new AppError("Alternativa A é obrigatória e precisa ser um texto", 400);
        }

        if (typeof this.alternativaB !== "string" || !this.alternativaB.trim()) {
            throw new AppError("Alternativa B é obrigatória e precisa ser um texto", 400);
        }

        if (typeof this.alternativaC !== "string" || !this.alternativaC.trim()) {
            throw new AppError("Alternativa C é obrigatória e precisa ser um texto", 400);
        }

        if (typeof this.alternativaD !== "string" || !this.alternativaD.trim()) {
            throw new AppError("Alternativa D é obrigatória e precisa ser um texto", 400);
        }

        if (this.alternativaE !== undefined && this.alternativaE !== null) {
            if (typeof this.alternativaE !== "string" || !this.alternativaE.trim()) {
                throw new AppError("Alternativa E precisa ser um texto e não pode ser vazio", 400);
            }
        }

        if (typeof this.correta !== "string" || !this.correta.trim()) {
            throw new AppError("Alternativa correta é obrigatória e precisa ser um texto", 400);
        }

        if (typeof this.correcao !== "string" || !this.correcao.trim()) {
            throw new AppError("Correção é obrigatório e precisa ser um texto", 400);
        }

        const questao = await prisma.questao.create({
            data: {
                enunciado: this.enunciado.trim(),
                banca: this.banca?.trim() ?? null,
                ano: this.ano ?? null,
                alternativaA: this.alternativaA.trim(),
                alternativaB: this.alternativaB.trim(),
                alternativaC: this.alternativaC.trim(),
                alternativaD: this.alternativaD.trim(),
                alternativaE: this.alternativaE?.trim() ?? null,
                correta: this.correta.trim(),
                correcao: this.correcao.trim()
            }
        });

        return questao;
    }

    async atualizar(id) {
        if (this.enunciado !== undefined) {
            if (typeof this.enunciado !== "string" || !this.enunciado.trim()) {
                throw new AppError("Enunciado é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.banca !== undefined && this.banca !== null) {
            if (typeof this.banca !== "string" || !this.banca.trim()) {
                throw new AppError("Banca precisa ser um texto e não pode ser vazia", 400);
            }
        }

        if (this.ano !== undefined && this.ano !== null) {
            if (!Number.isInteger(this.ano)) {
                throw new AppError("Ano precisa ser um número", 400);
            }
        }

        if (this.alternativaA !== undefined) {
            if (typeof this.alternativaA !== "string" || !this.alternativaA.trim()) {
                throw new AppError("Alternativa A é obrigatória e precisa ser um texto", 400);
            }
        }

        if (this.alternativaB !== undefined) {
            if (typeof this.alternativaB !== "string" || !this.alternativaB.trim()) {
                throw new AppError("Alternativa B é obrigatória e precisa ser um texto", 400);
            }
        }

        if (this.alternativaC !== undefined) {
            if (typeof this.alternativaC !== "string" || !this.alternativaC.trim()) {
                throw new AppError("Alternativa C é obrigatória e precisa ser um texto", 400);
            }
        }

        if (this.alternativaD !== undefined) {
            if (typeof this.alternativaD !== "string" || !this.alternativaD.trim()) {
                throw new AppError("Alternativa D é obrigatória e precisa ser um texto", 400);
            }
        }

        if (this.alternativaE !== undefined && this.alternativaE !== null) {
            if (typeof this.alternativaE !== "string" || !this.alternativaE.trim()) {
                throw new AppError("Alternativa E precisa ser um texto e não pode ser vazio", 400);
            }
        }

        if (this.correta !== undefined) {
            if (typeof this.correta !== "string" || !this.correta.trim()) {
                throw new AppError("Alternativa correta é obrigatória e precisa ser um texto", 400);
            }
        }

        if (this.correcao !== undefined) {
            if (typeof this.correcao !== "string" || !this.correcao.trim()) {
                throw new AppError("Correção é obrigatório e precisa ser um texto", 400);
            }
        }

        const questaoAntiga = await QuestoesModel.buscaPorId(id);
        const questaoNova = await prisma.questao.update({
            where: { id },
            data: {
                enunciado: this.enunciado?.trim(),
                banca: this.banca === null ? null : this.banca?.trim(),
                ano: this.ano === null ? null : this.ano,
                alternativaA: this.alternativaA?.trim(),
                alternativaB: this.alternativaB?.trim(),
                alternativaC: this.alternativaC?.trim(),
                alternativaD: this.alternativaD?.trim(),
                alternativaE: this.alternativaE?.trim() ?? null,
                correta: this.correta?.trim(),
                correcao: this.correcao?.trim(),
            }
        });

        return { questaoAntiga, questaoNova };
    }
}