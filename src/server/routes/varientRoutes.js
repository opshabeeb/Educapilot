import express from "express";
import {
  createVarient,
  deleteVarient,
  getVarientById,
  getVarients,
  getVarientsWithVarient,
  updateVarient,
} from "../controllers/Varients.js";
import { upload } from "../config/multer.js";

const router = express.Router();

router.post("/", upload.array("images", 5), createVarient);
router.get("/", getVarients);
router.get("/:id", getVarientById);
router.get("/variant/:id", getVarientsWithVarient);
router.put("/:id", upload.array("images", 5), updateVarient);
router.delete("/:id", deleteVarient);

export default router;
