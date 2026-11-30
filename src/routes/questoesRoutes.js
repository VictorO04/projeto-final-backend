import { Router } from "express";
import { getAllQuestoes, getQuestaoById, deleteQuestao, postQuestao, putQuestao } from "../controllers/questoesController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", getAllQuestoes);
router.get("/:id", getQuestaoById);

router.post("/", authMiddleware, isAdmin, postQuestao);
router.put("/:id", authMiddleware, isAdmin, putQuestao);
router.delete("/:id", authMiddleware, isAdmin, deleteQuestao);

export default router;