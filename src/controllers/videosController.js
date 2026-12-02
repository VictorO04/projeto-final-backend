import VideosModel from "../models/VideosModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllVideos = async (req, res) => {
    const videos = await VideosModel.buscarTodos();

    responderSucesso(res, "Vídeos listados com sucesso.", {
        total: videos.length,
        itens: videos
    });
}

export const getVideoById = async (req, res) => {
    const id = Number(req.params.id);
    const video = await VideosModel.buscaPorId(id);

    responderSucesso(res, `Vídeo com o ID ${id} encontrado.`, { item: video });
}

export const deleteVideo = async (req, res) => {
    const id = Number(req.params.id);
    const video = await VideosModel.deletar(id)

    responderSucesso(res, "Vídeo deletado com sucesso.", { item: video });
}

export const postVideo = async (req, res) => {
    const video = new VideosModel(req.body);
    const novoVideo = await video.criar();

    responderSucesso(res, "Vídeo criado com sucesso.", { item: novoVideo }, 201);
}

export const putVideo = async (req, res) => {
    const video = new VideosModel(req.body);
    const id = Number(req.params.id);
    const { videoNovo } = await video.atualizar(id);

    responderSucesso(res, "Vídeo atualizado com sucesso.", { item: videoNovo });
}