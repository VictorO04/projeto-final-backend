import QuestoesModel from "../models/questoesModel.js";
import { responderSucesso } from "../utils/apiResponse.js";

export const getAllQuestoes = async (req, res) => {
    const questoes = await QuestoesModel.buscarTodos(req.query);

    responderSucesso(res, "Questões listadas com sucesso.", {
        total: questoes.length,
        itens: questoes
    });
}

export const getQuestaoById = async (req, res) => {
    const id = Number(req.params.id);
    const questao = await QuestoesModel.buscaPorId(id);

    responderSucesso(res, `Questão com o ID ${id} encontrada.`, { item: questao });
}

export const deleteQuestao = async (req, res) => {
    const id = Number(req.params.id);
    const questao = await QuestoesModel.deletar(id)

    responderSucesso(res, "Questão deletada com sucesso.", { item: questao });
}

export const postQuestao = async (req, res) => {
    const questao = new QuestoesModel(req.body);
    const novaQuestao = await questao.criar();
    
    responderSucesso(res, "Questão criada com sucesso.", { item: novaQuestao }, 201);
}

    
export const putQuestao = async (req, res) => {
    const questao = new QuestoesModel(req.body);
    const id = Number(req.params.id);
    const { questaoNova } = await questao.atualizar(id);
    
    responderSucesso(res, "Questão atualizada com sucesso.", { item: questaoNova });
}