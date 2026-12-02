import prisma from "../lib/prisma.js";
import AppError from "../utils/AppError.js";

export default class ObrasModel {
    constructor (body) {
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new AppError("Corpo da requisição inválido", 400);
        }

        const { id, titulo, resumo, tipo, dataPublicacao, dataComposicao, urlImagem, filosofoId } = body;

        this.id = id;
        this.titulo = titulo;
        this.resumo = resumo;
        this.tipo = tipo;
        this.dataPublicacao = dataPublicacao === undefined
            ? undefined
            : dataPublicacao === null
                ? null
                : new Date(`${dataPublicacao}T00:00:00.000Z`);
        this.dataComposicao = dataComposicao === undefined
            ? undefined
            : dataComposicao === null
                ? null
                : new Date(`${dataComposicao}T00:00:00.000Z`);
        this.urlImagem = urlImagem;
        this.filosofoId = filosofoId;
    }

    static buscarTodos(filtros = {}) {
        const where = {};

        if (filtros.titulo) {
            where.titulo = {
                contains: filtros.titulo,
                mode: "insensitive"
            }
        }

        if (filtros.tipo) {
            where.tipo = {
                contains: filtros.tipo,
                mode: "insensitive"
            }
        }

        return prisma.obra.findMany({
            where,
            include: {
                filosofo: true
            }
        });
    }

    static async buscarPorId(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("ID precisa ser um inteiro válido", 400);
        }
        
        const obra = await prisma.obra.findUnique({
            where: { id },
            include: {
                filosofo: true
            }
        });
                
        if (!obra) {
            throw new AppError(`Obra com o ID ${id} não encontrado`, 404);
        }
                
        return obra;
    }

    static async deletar(id) {
        const obra = await ObrasModel.buscarPorId(id);

        await prisma.obra.delete({
            where: { id }
        });

        return obra;
    }

    async criar() {
        if (typeof this.titulo !== "string" || !this.titulo.trim()) {
            throw new AppError("Título é obrigatório e precisa ser um texto", 400);
        }

        if (typeof this.resumo !== "string" || !this.resumo.trim()) {
            throw new AppError("Resumo é obrigatório e precisa ser um texto", 400);
        }

        if (typeof this.tipo !== "string" || !this.tipo.trim()) {
            throw new AppError("Tipo é obrigatório e precisa ser um texto", 400);
        }

        if (this.dataPublicacao !== undefined && this.dataPublicacao !== null) {
            if (!(this.dataPublicacao instanceof Date) || isNaN(this.dataPublicacao.getTime())) {
                throw new AppError("Data de publicação inválida", 400);
            }
        }

        if (this.dataComposicao !== undefined && this.dataComposicao !== null) {
            if (!(this.dataComposicao instanceof Date) || isNaN(this.dataComposicao.getTime())) {
                throw new AppError("Data de composição inválida", 400);
            }
        }

        if (this.urlImagem !== undefined && this.urlImagem !== null) {
            if (typeof this.urlImagem !== "string" || !this.urlImagem.trim()) {
                throw new AppError("URL da Imagem precisa ser um texto e não pode ser vazio", 400);
            }
        }

        await ObrasModel.validarFilosofo(this.filosofoId);

        const obra = await prisma.obra.create({
            data: {
                titulo: this.titulo.trim(),
                resumo: this.resumo.trim(),
                tipo: this.tipo.trim(),
                dataPublicacao: this.dataPublicacao ?? null,
                dataComposicao: this.dataComposicao ?? null,
                urlImagem: this.urlImagem?.trim() ?? null,
                filosofoId: this.filosofoId
            },
            include: {
                filosofo: true
            }
        });

        return obra;
    }

    async atualizar(id) {
        if (this.titulo !== undefined) {
            if (typeof this.titulo !== "string" || !this.titulo.trim()) {
                throw new AppError("Título é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.resumo !== undefined) {
            if (typeof this.resumo !== "string" || !this.resumo.trim()) {
                throw new AppError("Resumo é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.tipo !== undefined) {
            if (typeof this.tipo !== "string" || !this.tipo.trim()) {
                throw new AppError("Tipo é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.dataPublicacao !== undefined && this.dataPublicacao !== null) {
            if (!(this.dataPublicacao instanceof Date) || isNaN(this.dataPublicacao.getTime())) {
                throw new AppError("Data de publicação inválida", 400);
            }
        }

        if (this.dataComposicao !== undefined && this.dataComposicao !== null) {
            if (!(this.dataComposicao instanceof Date) || isNaN(this.dataComposicao.getTime())) {
                throw new AppError("Data de composição inválida", 400);
            }
        }

        if (this.urlImagem !== undefined && this.urlImagem !== null) {
            if (typeof this.urlImagem !== "string" || !this.urlImagem.trim()) {
                throw new AppError("URL da Imagem precisa ser um texto e não pode ser vazio", 400);
            }
        }

        if (this.filosofoId !== undefined) {
            await ObrasModel.validarFilosofo(this.filosofoId);
        }

        const obraAntiga = await ObrasModel.buscarPorId(id);
        const obraNova = await prisma.obra.update({
            where: { id },
            data: {
                titulo: this.titulo?.trim(),
                resumo: this.resumo?.trim(),
                tipo: this.tipo?.trim(),
                dataPublicacao: this.dataPublicacao,
                dataComposicao: this.dataComposicao,
                urlImagem: this.urlImagem?.trim(),
                filosofoId: this.filosofoId
            }
        });

        return { obraAntiga, obraNova };
    }

    static async validarFilosofo(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("ID da filósofo é obrigatório e precisa ser um número", 400);
        }

        const filosofo = await prisma.filosofo.findUnique({
            where: { id }
        });

        if (!filosofo) {
            throw new AppError("filósofo não encontrado", 404);
        }
    }
}