import CarreirasEstagiosModel from "../models/CarreirasEstagiosModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const listar = async (req, res) => {
    const registros = await CarreirasEstagiosModel.buscarTodos(req.query);

    responderSucesso(res, "Carreiras e estágios listados com sucesso.", {
        total: registros.length,
        itens: registros
    });
};

export const buscarPorId = async (req, res) => {
    const registro = await CarreirasEstagiosModel.buscarPorId(Number(req.params.id));

    responderSucesso(res, "Registro encontrado.", { item: registro });
};

export const criar = async (req, res) => {
    const model = new CarreirasEstagiosModel(req.body);
    const registro = await model.criar();

    responderSucesso(res, "Registro criado com sucesso.", { item: registro }, 201);
};

export const atualizar = async (req, res) => {
    const model = new CarreirasEstagiosModel(req.body);
    const { registroNovo } = await model.atualizar(Number(req.params.id));

    responderSucesso(res, "Registro atualizado com sucesso.", { item: registroNovo });
};

export const deletar = async (req, res) => {
    const registro = await CarreirasEstagiosModel.deletar(Number(req.params.id));

    responderSucesso(res, "Registro excluído com sucesso.", { item: registro });
};
