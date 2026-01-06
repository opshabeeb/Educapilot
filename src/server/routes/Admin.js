import express from "express";
import {
  deleteAdmin,
  fetchAllAdmins,
  getAuth,
  loginAdmin,
  logoutAdmin,
  registerAdmin,
  updateAdmin,
} from "../controllers/Admin.js";
import { requireRole } from "../authentication/authMiddleware.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.post("/logout", logoutAdmin);
router.get("/auth", getAuth);
router.get("/", requireRole("admin"), fetchAllAdmins);
router.put("/:id", requireRole("admin"), updateAdmin);
router.delete("/:id", requireRole("admin"), deleteAdmin);

export default router;
