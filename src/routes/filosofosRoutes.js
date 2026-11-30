import { Router } from "express";
import { getAllFilosofos, getFilosofoById, deleteFilosofo, postFilosofo, putFilosofo } from "../controllers/filosofosController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", getAllFilosofos);
router.get("/:id", getFilosofoById);

router.delete("/:id", authMiddleware, isAdmin, deleteFilosofo);
router.post("/", authMiddleware, isAdmin, postFilosofo);
router.put("/:id", authMiddleware, isAdmin, putFilosofo);

export default router;