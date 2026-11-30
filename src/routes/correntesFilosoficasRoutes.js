import { Router } from "express";
import { getAllCorrentes, getCorrenteById, deleteCorrente, postCorrente, putCorrente } from "../controllers/correntesFilosoficasController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", getAllCorrentes);
router.get("/:id", getCorrenteById);

router.put("/:id", authMiddleware, isAdmin, putCorrente);
router.delete("/:id", authMiddleware, isAdmin, deleteCorrente);
router.post("/", authMiddleware, isAdmin, postCorrente);

export default router;