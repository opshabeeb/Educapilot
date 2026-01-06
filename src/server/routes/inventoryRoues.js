import express from "express";
import {
  createInventoryEntry,
  getInventoryEntries,
  getInventorySummary,
} from "../controllers/Inventory.js";
import { Validate } from "../middlewares/validator.js";
import { createInventoryEntrySchema } from "../validators/inventory.validator.js";

const router = express.Router();

router.post("/", Validate(createInventoryEntrySchema), createInventoryEntry);
router.get("/", getInventoryEntries); //varient id
router.get("/summary", getInventorySummary);

export default router;
