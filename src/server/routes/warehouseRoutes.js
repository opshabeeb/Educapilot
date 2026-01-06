import express from "express";
import {
  createWarehouse,
  deleteWarehouse,
  fetchWarehouses,
  updateWarehouse,
} from "../controllers/Warehouse.js";

const router = express.Router();

router.post("/", createWarehouse);
router.get("/", fetchWarehouses);
router.put("/:id", updateWarehouse);
router.delete("/:id", deleteWarehouse);

export default router;
