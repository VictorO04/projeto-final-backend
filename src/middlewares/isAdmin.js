import { responderErro } from '../utils/apiResponse.js';

export default function isAdmin(req, res, next) {
    if (req.usuarioLogado?.role === 'ADMIN') {
        return next();
    }
    return responderErro(res, 'Acesso restrito a administradores.', 403);
}