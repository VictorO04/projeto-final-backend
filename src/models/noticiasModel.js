import { prisma } from "../lib/prisma.js";
import AppError from "../utils/AppError.js";

export default class NoticiasModel {
    constructor(body) {
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new AppError("Corpo da requisição inválido", 400);
        }

        const { id, titulo, resumo, conteudoCompleto, tipo, dataPublicacao, urlImagem, urlNoticia } = body;

        this.id = id;
        this.titulo = titulo;
        this.resumo = resumo;
        this.conteudoCompleto = conteudoCompleto;
        this.tipo = tipo;
        this.dataPublicacao = dataPublicacao !== undefined && dataPublicacao !== null
            ? new Date(`${dataPublicacao}T00:00:00.000Z`)
            : dataPublicacao;
        this.urlImagem = urlImagem;
        this.urlNoticia = urlNoticia;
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

        return prisma.noticia.findMany({ where });
    }

    static async buscarPorId(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("ID precisa ser um inteiro válido", 400);
        }
        
        const noticia = await prisma.noticia.findUnique({
            where: { id }
        });
                
        if (!noticia) {
            throw new AppError(`Notícia com o ID ${id} não encontrado`, 404);
        }
                
        return noticia;
    }

    static async deletar(id) {
        const noticia = await NoticiasModel.buscarPorId(id);

        await prisma.noticia.delete({
            where: { id }
        });

        return noticia;
    }

    async criar() {
        if (typeof this.titulo !== "string" || !this.titulo.trim()) {
            throw new AppError("Título é obrigatório e precisa ser um texto", 400);
        }

        await NoticiasModel.validarTitulo(this.titulo.trim());

        if (typeof this.resumo !== "string" || !this.resumo.trim()) {
            throw new AppError("Resumo é obrigatório e precisa ser um texto", 400);
        }

        if (typeof this.conteudoCompleto !== "string" || !this.conteudoCompleto.trim()) {
            throw new AppError("Conteúdo completo é obrigatório e precisa ser um texto", 400);
        }

        if (typeof this.tipo !== "string" || !this.tipo.trim()) {
            throw new AppError("Tipo é obrigatório e precisa ser um texto", 400);
        }

        if (!(this.dataPublicacao instanceof Date) || isNaN(this.dataPublicacao.getTime())) {
            throw new AppError("Data de publicação inválida", 400);
        }

        if (this.urlImagem !== undefined && this.urlImagem !== null) {
            if (typeof this.urlImagem !== "string" || !this.urlImagem.trim()) {
                throw new AppError("URL da Imagem precisa ser um texto e não pode ser vazio", 400);
            }
        }

        if (typeof this.urlNoticia !== "string" || !this.urlNoticia.trim()) {
            throw new AppError("URL da notícia é obrigatório e precisa ser um texto", 400);
        }

        const noticia = await prisma.noticia.create({
            data: {
                titulo: this.titulo.trim(),
                resumo: this.resumo.trim(),
                conteudoCompleto: this.conteudoCompleto.trim(),
                tipo: this.tipo.trim(),
                dataPublicacao: this.dataPublicacao,
                urlImagem: this.urlImagem?.trim() ?? null,
                urlNoticia: this.urlNoticia.trim()
            }
        });

        return noticia;
    }

    async atualizar(id) {
        if (this.titulo !== undefined) {
            if (typeof this.titulo !== "string" || !this.titulo.trim()) {
                throw new AppError("Título é obrigatório e precisa ser um texto", 400);
            }
            await NoticiasModel.validarTitulo(this.titulo.trim(), id);
        }

        if (this.resumo !== undefined) {
            if (typeof this.resumo !== "string" || !this.resumo.trim()) {
                throw new AppError("Resumo é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.conteudoCompleto !== undefined) {
            if (typeof this.conteudoCompleto !== "string" || !this.conteudoCompleto.trim()) {
                throw new AppError("Conteúdo completo é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.tipo !== undefined) {
            if (typeof this.tipo !== "string" || !this.tipo.trim()) {
                throw new AppError("Tipo é obrigatório e precisa ser um texto", 400);
            }
        }

        if (this.dataPublicacao !== undefined) {
            if (!(this.dataPublicacao instanceof Date) || isNaN(this.dataPublicacao.getTime())) {
                throw new AppError("Data de publicação inválida", 400);
            }
        }

        if (this.urlImagem !== undefined && this.urlImagem !== null) {
            if (typeof this.urlImagem !== "string" || !this.urlImagem.trim()) {
                throw new AppError("URL da Imagem precisa ser um texto e não pode ser vazio", 400);
            }
        }

        if (this.urlNoticia !== undefined) {
            if (typeof this.urlNoticia !== "string" || !this.urlNoticia.trim()) {
                throw new AppError("URL da notícia é obrigatório e precisa ser um texto", 400);
            }
        }

        const noticiaAntiga = await NoticiasModel.buscarPorId(id);
        const noticiaNova = await prisma.noticia.update({
            where: { id },
            data: {
                titulo: this.titulo?.trim(),
                resumo: this.resumo?.trim(),
                conteudoCompleto: this.conteudoCompleto?.trim(),
                tipo: this.tipo?.trim(),
                dataPublicacao: this.dataPublicacao,
                urlImagem: this.urlImagem === null ? null : this.urlImagem?.trim(),
                urlNoticia: this.urlNoticia?.trim()
            }
        });
        
        return { noticiaAntiga, noticiaNova };
    }

    static async validarTitulo(titulo, id = undefined) {
        const noticia = await prisma.noticia.findUnique({
            where: { titulo }
        });
    
        if (noticia && noticia.id !== id) {
            throw new AppError("Já existe uma notícia com esse título", 409);
        }
    }
}