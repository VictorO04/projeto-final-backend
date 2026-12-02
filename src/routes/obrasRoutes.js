import express from "express";
import * as obrasControllers from "../controllers/obrasControllers.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = express.Router();

router.get("/", obrasControllers.getAllObras);
router.get("/:id", obrasControllers.getObraById);

router.post("/", authMiddleware, isAdmin, obrasControllers.postObra);
router.put("/:id", authMiddleware, isAdmin, obrasControllers.putObra);
router.delete("/:id", authMiddleware, isAdmin, obrasControllers.deleteObra);

export default router;