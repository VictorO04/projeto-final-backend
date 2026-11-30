export default function isAdmin(req, res, next) {
    if (req.usuarioLogado?.role !== "ADMIN") {
        return res.status(403).json({ error: "Acesso negado. Apenas administradores." });
    }
    next();
}