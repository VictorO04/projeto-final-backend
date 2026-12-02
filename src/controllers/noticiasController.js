import NoticiasModel from "../models/noticiasModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllNoticias = async (req, res) => {
    const noticias = await NoticiasModel.buscarTodos(req.query);

    responderSucesso(res, "Notícias listadas com sucesso.", {
        total: noticias.length,
        itens: noticias
    });
}

export const getNoticiaById = async (req, res) => {
    const id = Number(req.params.id);
    const noticia = await NoticiasModel.buscarPorId(id);

    responderSucesso(res, `Notícia com o ID ${id} encontrada.`, { item: noticia });
}

export const deleteNoticia = async (req, res) => {
    const id = Number(req.params.id);
    const noticia = await NoticiasModel.deletar(id)

    responderSucesso(res, "Notícia deletada com sucesso.", { item: noticia });
}

export const postNoticia = async (req, res) => {
    const noticia = new NoticiasModel(req.body);
    const novaNoticia = await noticia.criar();
    
    responderSucesso(res, "Notícia criada com sucesso.", { item: novaNoticia }, 201);
}

    
export const putNoticia = async (req, res) => {
    const noticia = new NoticiasModel(req.body);
    const id = Number(req.params.id);
    const { noticiaNova } = await noticia.atualizar(id);
    
    responderSucesso(res, "Notícia atualizada com sucesso.", { item: noticiaNova });
}