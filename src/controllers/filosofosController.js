import FilosofosModel from "../models/filosofosModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllFilosofos = async (req, res) => {
    const filosofos = await FilosofosModel.buscarTodos(req.query);

    responderSucesso(res, "Filósofos listados com sucesso.", {
        total: filosofos.length,
        itens: filosofos
    });
}

export const getFilosofoById = async (req, res) => {
    const id = Number(req.params.id);
    const filosofo = await FilosofosModel.buscaPorId(id);

    responderSucesso(res, `Filósofo com o ID ${id} encontrado.`, { item: filosofo });
}

export const deleteFilosofo = async (req, res) => {
    const id = Number(req.params.id);
    const filosofo = await FilosofosModel.deletar(id)

    responderSucesso(res, "Filósofo deletado com sucesso.", { item: filosofo });
}

export const postFilosofo = async (req, res) => {
    const filosofo = new FilosofosModel(req.body);
    const novoFilosofo = await filosofo.criar();
    
    responderSucesso(res, "Filósofo criado com sucesso.", { item: novoFilosofo }, 201);
}

    
export const putFilosofo = async (req, res) => {
    const filosofo = new FilosofosModel(req.body);
    const id = Number(req.params.id);
    const { filosofoAntigo, filosofoNovo } = await filosofo.atualizar(id);
    
    responderSucesso(res, "Filósofo atualizado com sucesso.", { item: filosofoNovo });
}