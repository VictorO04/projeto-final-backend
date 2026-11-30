import { Router } from "express";
import {getAllNoticias, getNoticiaById, deleteNoticia, postNoticia, putNoticia } from "../controllers/noticiasController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", getAllNoticias);
router.get("/:id", getNoticiaById);

router.post("/", authMiddleware, isAdmin, postNoticia);
router.put("/:id", authMiddleware, isAdmin, putNoticia);
router.delete("/:id", authMiddleware, isAdmin, deleteNoticia);

export default router;