import jwt from "jsonwebtoken";

export default function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            error: "Acesso negado. Token não fornecido."
        });
    }

    const partes = authHeader.split(" ");

    if (partes.length !== 2 || partes[0] !== "Bearer") {
        return res.status(401).json({
            error: "Token mal formatado. Use o padrão: Bearer <token>"
        });
    }

    const token = partes[1];

    try {
        const dadosDecodificados = jwt.verify(token, process.env.JWT_SECRET);
        
        req.usuarioLogado = dadosDecodificados;
        
        return next();
    } catch (error) {
        return res.status(401).json({
            error: "Token inválido ou expirado. Faça login novamente."
        });
    }
}