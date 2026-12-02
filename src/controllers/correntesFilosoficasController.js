import CorrentesFilosoficasModel from "../models/CorrentesFilosoficasModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllCorrentes = async (req, res) => {
    const correntes = await CorrentesFilosoficasModel.buscarTodos(req.query);

    responderSucesso(res, "Correntes filosóficas listadas com sucesso.", {
        total: correntes.length,
        itens: correntes
    });
}

export const getCorrenteById = async (req, res) => {
    const id = Number(req.params.id);
    const corrente = await CorrentesFilosoficasModel.buscarPorId(id);

    responderSucesso(res, `Corrente filosófica com o ID ${id} encontrada.`, { item: corrente });
}

export const deleteCorrente = async (req, res) => {
    const id = Number(req.params.id);
    const corrente = await CorrentesFilosoficasModel.deletar(id)

    responderSucesso(res, "Corrente filosófica deletada com sucesso.", { item: corrente });
}

export const postCorrente = async (req, res) => {
    const corrente = new CorrentesFilosoficasModel(req.body);
    const novacorrente = await corrente.criar();
    
    responderSucesso(res, "Corrente filosófica criada com sucesso.", { item: novacorrente }, 201);
}

    
export const putCorrente = async (req, res) => {
    const corrente = new CorrentesFilosoficasModel(req.body);
    const id = Number(req.params.id);
    const { correnteNova } = await corrente.atualizar(id);
    
    responderSucesso(res, "Corrente filosófica atualizada com sucesso.", { item: correnteNova });
}