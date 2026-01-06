import express from "express";
import {
  createAddress,
  createAddressByAdmin,
  getAddressByAdmin,
  getAddressById,
  getAddresses,
  updateAddress,
} from "../controllers/Address.js";

const router = express.Router();

router.post("/", createAddress);
router.post("/admin", createAddressByAdmin);
router.put("/:id", updateAddress);
router.get("/", getAddresses);
router.get("/:id", getAddressById);
router.get("/user/:id", getAddressByAdmin);

export default router;
