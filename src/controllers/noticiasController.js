import NoticiasModel from "../models/noticiasModel.js";

export const getAllNoticias = async (req, res) => {
    const noticias = await NoticiasModel.buscarTodos(req.query);

    res.json({
        total: noticias.length,
        noticias
    });
}

export const getNoticiaById = async (req, res) => {
    const id = Number(req.params.id);
    const noticia = await NoticiasModel.buscarPorId(id);

    res.json({
        mensagem: `Notícia com o ID ${id} encontrada`,
        noticia
    });
}

export const deleteNoticia = async (req, res) => {
    const id = Number(req.params.id);
    const noticia = await NoticiasModel.deletar(id)

    res.json({
        mensagem: "Notícia deletada com sucesso",
        noticia
    });
}

export const postNoticia = async (req, res) => {
    const noticia = new NoticiasModel(req.body);
    const novaNoticia = await noticia.criar();
    
    res.status(201).json({
        mensagem: "Notícia criado com sucesso",
        noticia: novaNoticia
    });
}

    
export const putNoticia = async (req, res) => {
    const noticia = new NoticiasModel(req.body);
    const id = Number(req.params.id);
    const { noticiaAntiga, noticiaNova } = await noticia.atualizar(id);
    
    res.json({
        mensagem: "Notícia atualizado com sucesso",
        noticiaAntiga,
        noticiaNova
    })
}