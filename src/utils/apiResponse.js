export function responderSucesso(res, mensagem, dados = null, status = 200) {
    return res.status(status).json({
        sucesso: true,
        mensagem,
        dados
    });
}

export function responderErro(res, mensagem, status = 400) {
    return res.status(status).json({
        sucesso: false,
        mensagem,
        dados: null
    });
}
