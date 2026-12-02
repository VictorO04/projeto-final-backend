import jwt from "jsonwebtoken";
import { responderErro } from "../utils/apiResponse.js";

export default function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return responderErro(res, "Acesso negado. Token não fornecido.", 401);
    }

    const partes = authHeader.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer") {
        return responderErro(res, "Token mal formatado. Use o padrão: Bearer <token>", 401);
    }

    const token = partes[1];

    try {
        const dadosDecodificados = jwt.verify(token, process.env.JWT_SECRET);
        
        req.usuarioLogado = dadosDecodificados;
        
        return next();
    } catch (error) {
        return responderErro(res, "Token inválido ou expirado. Faça login novamente.", 401);
    }
}