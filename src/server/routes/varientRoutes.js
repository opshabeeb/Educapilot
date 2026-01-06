import express from "express";
import {
  createVarient,
  deleteVarient,
  getVarientById,
  getVarients,
  getVarientsWithVarient,
  updateVarient,
} from "../controllers/Varients.js";

const router = express.Router();

router.post("/", createVarient);
router.get("/", getVarients);
router.get("/:id", getVarientById);
router.get("/variant/:id", getVarientsWithVarient);
router.put("/:id", updateVarient);
router.delete("/:id", deleteVarient);

export default router;
