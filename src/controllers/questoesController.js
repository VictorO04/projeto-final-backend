import QuestoesModel from "../models/questoesModel.js";

export const getAllQuestoes = async (req, res) => {
    const questoes = await QuestoesModel.buscarTodos(req.query);

    res.json({
        total: questoes.length,
        questoes
    });
}

export const getQuestaoById = async (req, res) => {
    const id = Number(req.params.id);
    const questao = await QuestoesModel.buscaPorId(id);

    res.json({
        mensagem: `Questão com o ID ${id} encontrada`,
        questao
    });
}

export const deleteQuestao = async (req, res) => {
    const id = Number(req.params.id);
    const questao = await QuestoesModel.deletar(id)

    res.json({
        mensagem: "Questão deletada com sucesso",
        questao
    });
}

export const postQuestao = async (req, res) => {
    const questao = new QuestoesModel(req.body);
    const novaQuestao = await questao.criar();
    
    res.status(201).json({
        mensagem: "Questão criada com sucesso",
        questao: novaQuestao
    });
}

    
export const putQuestao = async (req, res) => {
    const questao = new QuestoesModel(req.body);
    const id = Number(req.params.id);
    const { questaoAntiga, questaoNova } = await questao.atualizar(id);
    
    res.json({
        mensagem: "Questão atualizada com sucesso",
        questaoAntiga,
        questaoNova
    })
}