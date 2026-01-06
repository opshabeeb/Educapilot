import express from "express";
import ProductController from "../controllers/Product.js";
import { upload } from "../config/multer.js";

const router = express.Router();

router.post(
  "/",
  upload.fields([
    { name: "main_image", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  ProductController.createProduct
);
router.get("/", ProductController.getProducts);
router.get("/slug/:slug", ProductController.getProductBySlug);
router.get("/:id", ProductController.getProductById);
router.put(
  "/:id",
  upload.fields([
    { name: "main_image", maxCount: 1 },
    { name: "images", maxCount: 10 },
  ]),
  ProductController.updateProduct
);
router.delete("/:id", ProductController.deleteProduct);

export default router;
