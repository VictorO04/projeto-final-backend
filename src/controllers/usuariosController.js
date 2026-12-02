import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import usuariosModel from '../models/usuariosModel.js';
import jwt from "jsonwebtoken";
import { responderErro, responderSucesso } from "../utils/apiResponse.js";

export const cadastrar = async (req, res) => {
    try {
        const { nome, email, senha, frase } = req.body;

        if (!nome || !email || !senha) {
            return responderErro(res, "Nome, e-mail e senha são obrigatórios.", 400);
        }

        if (frase !== undefined && frase !== null && typeof frase !== "string") {
            return responderErro(res, "Frase precisa ser um texto.", 400);
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const usuario = await prisma.usuario.create({
            data: {
                nome,
                email,
                senha: senhaHash,
                frase: frase?.trim() || null,
            },
            select: {
                id: true,
                nome: true,
                email: true,
                frase: true,
                criadoEm: true,
            }
        });

        return responderSucesso(res, "Usuário criado com sucesso.", { item: usuario }, 201);
    } catch (error) {
        if (error.code === 'P2002') {
            return responderErro(res, "Este e-mail já está cadastrado.", 409);
        }
        console.error('Erro ao cadastrar usuário:', error);
        return responderErro(res, "Erro interno ao cadastrar usuário.", 500);
    }
};

export const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return responderErro(res, "E-mail e senha são obrigatórios.", 400);
        }

        const usuario = await prisma.usuario.findUnique({
            where: { email }
        });

        if (!usuario) {
            return responderErro(res, "E-mail ou senha inválidos.", 401);
        }

        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            return responderErro(res, "E-mail ou senha inválidos.", 401);
        }

        const token = jwt.sign(
            { id: usuario.id, email: usuario.email, role: usuario.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return responderSucesso(res, "Login realizado com sucesso.", {
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                frase: usuario.frase
            }
        });
    } catch (error) {
        console.error('Erro no login:', error);
        return responderErro(res, "Erro interno ao realizar login.", 500);
    }
};

export const buscarTodos = async (req, res) => {
    try {
        const registros = await usuariosModel.buscarTodos(req.query);

        return responderSucesso(res, "Usuários listados com sucesso.", {
            total: registros.length,
            itens: registros
        });
    } catch (error) {
        console.error("Erro ao buscar usuários:", error);
        return responderErro(res, "Erro ao buscar usuários.", 500);
    }
};

export const buscarPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const idNumerico = Number(id);
        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            return responderErro(res, "O ID enviado não é um inteiro válido.", 400);
        }

        const usuario = await usuariosModel.buscarPorId(idNumerico);

        if (!usuario) {
            return responderErro(res, "Usuário não encontrado.", 404);
        }

        return responderSucesso(res, "Usuário encontrado.", { item: usuario });
    } catch (error) {
        console.error("Erro ao buscar usuário:", error);
        return responderErro(res, "Erro ao buscar usuário.", 500);
    }
};

export const atualizar = async (req, res) => {
    try {
        const { id } = req.params;

        const idNumerico = Number(id);
        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            return responderErro(res, "ID inválido.", 400);
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return responderErro(res, "Corpo da requisição vazio. Envie os dados!", 400);
        }

        if (req.body.frase !== undefined && req.body.frase !== null &&
            typeof req.body.frase !== "string") {
            return responderErro(res, "Frase precisa ser um texto.", 400);
        }

        const usuarioExiste = await usuariosModel.buscarPorId(idNumerico);

        if (!usuarioExiste) {
            return responderErro(res, "Usuário não encontrado para atualizar.", 404);
        }

        const usuarioAtualizar = new usuariosModel({
            id: idNumerico,
            nome: req.body.nome ? req.body.nome.trim() : undefined,
            email: req.body.email ? req.body.email.trim().toLowerCase() : undefined,
            senha: req.body.senha,
            frase: req.body.frase
        });

        const dataAtualizada = await usuarioAtualizar.atualizar();

        return responderSucesso(
            res,
            `O usuário "${dataAtualizada.nome}" foi atualizado com sucesso.`,
            { item: dataAtualizada }
        );
    } catch (error) {
        console.error("Erro ao atualizar usuário:", error);

        if (error.code === "P2002") {
            return responderErro(res, "Este e-mail já está cadastrado.", 409);
        }

        return responderErro(res, "Erro ao atualizar usuário.", 500);
    }
};

export const deletar = async (req, res) => {
    try {
        const { id } = req.params;

        const idNumerico = Number(id);
        if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
            return responderErro(res, "ID inválido.", 400);
        }

        const usuario = await usuariosModel.buscarPorId(idNumerico);

        if (!usuario) {
            return responderErro(res, "Usuário não encontrado para deletar.", 404);
        }

        await usuario.deletar();

        return responderSucesso(res, `O usuário "${usuario.nome}" foi deletado com sucesso.`, {
            deletado: usuario.nome
        });
    } catch (error) {
        console.error("Erro ao deletar usuário:", error);
        return responderErro(res, "Erro ao deletar usuário.", 500);
    }
};