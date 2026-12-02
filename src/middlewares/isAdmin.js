import { responderErro } from "../utils/apiResponse.js";

export default function isAdmin(req, res, next) {
    if (req.usuarioLogado?.role !== "ADMIN") {
        return responderErro(res, "Acesso negado. Apenas administradores.", 403);
    }
    next();
}