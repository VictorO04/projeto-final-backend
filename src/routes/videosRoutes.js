import { Router } from "express";
import { getAllVideos, getVideoById, postVideo, deleteVideo, putVideo } from "../controllers/videosController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import isAdmin from "../middlewares/isAdmin.js";

const router = Router();

router.get("/", getAllVideos);
router.get("/:id", getVideoById);

router.post("/", authMiddleware, isAdmin, postVideo);
router.put("/:id", authMiddleware, isAdmin, putVideo);
router.delete("/:id", authMiddleware, isAdmin, deleteVideo);

export default router;