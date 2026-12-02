import { prisma } from "../lib/prisma.js";
import AppError from "../utils/AppError.js";

const TIPOS_VALIDOS = ["CARREIRA", "ESTAGIO"];

export default class CarreirasEstagiosModel {
    constructor(body) {
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            throw new AppError("Corpo da requisição inválido", 400);
        }

        const { titulo, tipo, descricao, curso, empresa, link } = body;

        this.titulo = titulo;
        this.tipo = tipo;
        this.descricao = descricao;
        this.curso = curso;
        this.empresa = empresa;
        this.link = link;
    }

    static buscarTodos(filtros = {}) {
        const where = {};

        if (filtros.tipo) {
            where.tipo = String(filtros.tipo).trim().toUpperCase();
        }

        return prisma.carreiraEstagio.findMany({
            where,
            orderBy: { titulo: "asc" }
        });
    }

    static async buscarPorId(id) {
        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError("ID precisa ser um inteiro válido", 400);
        }

        const registro = await prisma.carreiraEstagio.findUnique({ where: { id } });

        if (!registro) {
            throw new AppError(`Registro com o ID ${id} não encontrado`, 404);
        }

        return registro;
    }

    static async deletar(id) {
        const registro = await CarreirasEstagiosModel.buscarPorId(id);

        await prisma.carreiraEstagio.delete({ where: { id } });

        return registro;
    }

    async criar() {
        if (typeof this.titulo !== "string" || !this.titulo.trim()) {
            throw new AppError("Título é obrigatório", 400);
        }

        if (typeof this.descricao !== "string" || !this.descricao.trim()) {
            throw new AppError("Descrição é obrigatória", 400);
        }

        const tipo = this.validarTipo(this.tipo);
        this.validarCamposOpcionais();

        return prisma.carreiraEstagio.create({
            data: {
                titulo: this.titulo.trim(),
                tipo,
                descricao: this.descricao.trim(),
                curso: this.curso?.trim() ?? null,
                empresa: this.empresa?.trim() ?? null,
                link: this.link?.trim() ?? null
            }
        });
    }

    async atualizar(id) {
        if (this.titulo !== undefined &&
            (typeof this.titulo !== "string" || !this.titulo.trim())) {
            throw new AppError("Título precisa ser um texto não vazio", 400);
        }

        if (this.descricao !== undefined &&
            (typeof this.descricao !== "string" || !this.descricao.trim())) {
            throw new AppError("Descrição precisa ser um texto não vazio", 400);
        }

        const tipo = this.tipo === undefined ? undefined : this.validarTipo(this.tipo);
        this.validarCamposOpcionais();

        const registroAntigo = await CarreirasEstagiosModel.buscarPorId(id);
        const registroNovo = await prisma.carreiraEstagio.update({
            where: { id },
            data: {
                titulo: this.titulo?.trim(),
                tipo,
                descricao: this.descricao?.trim(),
                curso: this.curso === undefined ? undefined : this.curso?.trim() ?? null,
                empresa: this.empresa === undefined ? undefined : this.empresa?.trim() ?? null,
                link: this.link === undefined ? undefined : this.link?.trim() ?? null
            }
        });

        return { registroAntigo, registroNovo };
    }

    validarTipo(tipo) {
        if (typeof tipo !== "string") {
            throw new AppError("Tipo deve ser CARREIRA ou ESTAGIO", 400);
        }

        const tipoNormalizado = tipo.trim().toUpperCase();
        if (!TIPOS_VALIDOS.includes(tipoNormalizado)) {
            throw new AppError("Tipo deve ser CARREIRA ou ESTAGIO", 400);
        }

        return tipoNormalizado;
    }

    validarCamposOpcionais() {
        for (const [campo, nome] of [
            [this.curso, "Curso"],
            [this.empresa, "Empresa"],
            [this.link, "Link"]
        ]) {
            if (campo !== undefined && campo !== null &&
                (typeof campo !== "string" || !campo.trim())) {
                throw new AppError(`${nome} precisa ser um texto não vazio`, 400);
            }
        }
    }
}
