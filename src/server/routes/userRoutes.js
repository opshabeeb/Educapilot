import express from "express";
import {
  deleteUser,
  fetchAllUsers,
  fetchUserById,
  loginUser,
  registerUser,
  toggleStatus,
  updateUser,
} from "../controllers/Users.js";

const router = express.Router();

router.post("/signup", registerUser);
router.post("/login", loginUser);
router.get("/", fetchAllUsers);
router.get("/:id", fetchUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.put("/toggle-status/:id", toggleStatus);

export default router;
