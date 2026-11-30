import express from "express";
import * as obrasControllers from "../controllers/obrasControllers.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.get("/", obrasControllers.buscarTodos);
router.get("/:id", obrasControllers.buscarPorId);

router.post("/", authMiddleware, isAdmin, obrasControllers.criar);
router.put("/:id", authMiddleware, isAdmin, obrasControllers.atualizar);
router.delete("/:id", authMiddleware, isAdmin, obrasControllers.deletar);

export default router;