import express from "express";
import CategoryController from "../controllers/Category.js";
import { Validate } from "../middlewares/validator.js";
import { categorySchema } from "../validators/category.vailidator.js";

const router = express.Router();

router.post("/", Validate(categorySchema), CategoryController.createCategory);
router.get("/", CategoryController.getCategories);
router.get("/:id", CategoryController.getCategoryById);
router.put("/:id", CategoryController.updateCategory);
router.delete("/:id", CategoryController.deleteCategory);
router.get("/:id/children", CategoryController.getChildren);

export default router;
