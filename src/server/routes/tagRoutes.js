import express from "express";
import {
  createTags,
  deleteTag,
  getAllTags,
  updateTag,
} from "../controllers/Tags.js";

const router = express.Router();

router.post("", createTags);
router.get("", getAllTags);
router.put("/:id", updateTag);
router.delete("/:id", deleteTag);

export default router;
