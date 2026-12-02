import { Router } from "express";
import {
    atualizar,
    buscarPorId,
    criar,
    deletar,
    listar
} from "../controllers/carreirasEstagiosController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", listar);
router.get("/:id", buscarPorId);
router.post("/", authMiddleware, isAdmin, criar);
router.put("/:id", authMiddleware, isAdmin, atualizar);
router.delete("/:id", authMiddleware, isAdmin, deletar);

export default router;
