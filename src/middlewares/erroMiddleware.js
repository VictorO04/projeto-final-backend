import { responderErro } from "../utils/apiResponse.js";

const erroMiddleware = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const status = error.statusCode || error.status || 500;
    const mensagem = status >= 500
        ? "Erro interno do servidor"
        : error.message || "Erro interno do servidor";

    if (status >= 500) {
        console.error(error);
    }

    return responderErro(res, mensagem, status);
};

export default erroMiddleware;
