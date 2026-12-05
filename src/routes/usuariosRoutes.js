import { Router } from "express";
import {
    cadastrar,
    login,
    buscarTodos,
    buscarPorId,
    atualizar,
    deletar
} from "../controllers/usuariosController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isOwnerOrAdmin from "../middlewares/isOwnerOrAdmin.js";

const router = Router();

router.get("/", buscarTodos);
router.get("/:id", buscarPorId);
router.post("/", cadastrar);
router.post("/login", login);

router.put("/:id", authMiddleware, isOwnerOrAdmin, atualizar);
router.delete("/:id", authMiddleware, isOwnerOrAdmin, deletar);

export default router;
