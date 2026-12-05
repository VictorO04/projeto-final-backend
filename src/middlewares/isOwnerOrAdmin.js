import { responderErro } from '../utils/apiResponse.js';

export default function isOwnerOrAdmin(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return responderErro(res, 'ID inválido.', 400);
    }
    if (req.usuarioLogado?.role === 'ADMIN' || Number(req.usuarioLogado?.id) === id) {
        return next();
    }
    return responderErro(res, 'Você só pode alterar sua própria conta.', 403);
}
