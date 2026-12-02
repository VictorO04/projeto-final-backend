import ObrasModel from "../models/obrasModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllObras = async (req, res) => {
    const obras = await ObrasModel.buscarTodos(req.query);

    responderSucesso(res, "Obras listadas com sucesso.", {
        total: obras.length,
        itens: obras
    });
}

export const getObraById = async (req, res) => {
    const id = Number(req.params.id);
    const obra = await ObrasModel.buscarPorId(id);

    responderSucesso(res, `Obra com o ID ${id} encontrada.`, { item: obra });
}

export const deleteObra = async (req, res) => {
    const id = Number(req.params.id);
    const obra = await ObrasModel.deletar(id)

    responderSucesso(res, "Obra deletada com sucesso.", { item: obra });
}

export const postObra = async (req, res) => {
    const obra = new ObrasModel(req.body);
    const novaObra = await obra.criar();
    
    responderSucesso(res, "Obra criada com sucesso.", { item: novaObra }, 201);
}

    
export const putObra = async (req, res) => {
    const obra = new ObrasModel(req.body);
    const id = Number(req.params.id);
    const { obraNova } = await obra.atualizar(id);
    
    responderSucesso(res, "Obra atualizada com sucesso.", { item: obraNova });
}