import { Router } from "express";
import { getAllQuestoes, getQuestaoById, deleteQuestao, postQuestao, putQuestao } from "../controllers/questoesController.js";

const router = Router();

router.get("/", getAllQuestoes);
router.get("/:id", getQuestaoById);
router.delete("/:id", deleteQuestao);
router.post("/", postQuestao);
router.put("/:id", putQuestao);

export default router;