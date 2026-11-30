import ObrasModel from "../models/obrasModel.js";

export const getAllObras = async (req, res) => {
    const obras = await ObrasModel.buscarTodos(req.query);

    res.json({
        total: obras.length,
        obras
    });
}

export const getObraById = async (req, res) => {
    const id = Number(req.params.id);
    const obra = await ObrasModel.buscarPorId(id);

    res.json({
        mensagem: `Obra com o ID ${id} encontrada`,
        obra
    });
}

export const deleteObra = async (req, res) => {
    const id = Number(req.params.id);
    const obra = await ObrasModel.deletar(id)

    res.json({
        mensagem: "Obra deletada com sucesso",
        obra
    });
}

export const postObra = async (req, res) => {
    const obra = new ObrasModel(req.body);
    const novaObra = await obra.criar();
    
    res.status(201).json({
        mensagem: "Obra criada com sucesso",
        obra: novaObra
    });
}

    
export const putObra = async (req, res) => {
    const obra = new ObrasModel(req.body);
    const id = Number(req.params.id);
    const { obraAntiga, obraNova } = await obra.atualizar(id);
    
    res.json({
        mensagem: "Obra atualizada com sucesso",
        obraAntiga,
        obraNova
    })
}