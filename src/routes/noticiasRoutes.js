import { Router } from "express";
import {getAllNoticias, getNoticiaById, deleteNoticia, postNoticia, putNoticia } from "../controllers/noticiasController.js";

const router = Router();

router.get("/", getAllNoticias);
router.get("/:id", getNoticiaById);
router.delete("/:id", deleteNoticia);
router.post("/", postNoticia);
router.put("/:id", putNoticia);

export default router;