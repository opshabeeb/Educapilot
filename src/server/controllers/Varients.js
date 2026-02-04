import mongoose from "mongoose";
import Varient from "../modals/Varients.js";
import Product from "../modals/Product.js";
import Warehouse from "../modals/Warehouse.js";
import InventoryEntry from "../modals/Inventory.js";
import { deleteFiles } from "../helpers/file.js";

export const createVarient = async (req, res) => {
  try {
    const {
      product,
      sku,
      price,
      selling_price,
      attributes = [],
      stock = [],
      isActive = true,
      imageUrls,
    } = req.body;

    console.log(req.files);

    const uploadedImages = req.files
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    console.log("uploaded images", uploadedImages);
    // Collect images from URLs (can be a single string or array)
    let urlImages = [];
    if (imageUrls) {
      if (Array.isArray(imageUrls)) {
        urlImages = imageUrls;
      } else {
        // If single URL sent as string
        urlImages = [imageUrls];
      }
    }

    const allImages = [...uploadedImages, ...urlImages];

    // Basic validation
    if (!product || !sku || !price) {
      return res.status(400).json({
        message: "Product, SKU and price are required",
      });
    }

    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Ensure SKU is unique
    const existingSku = await Varient.findOne({ sku });
    if (existingSku) {
      return res.status(400).json({ message: "SKU already exists" });
    }

    const applicableVariants = productDoc.applicable_variants || [];
    console.log("appv", applicableVariants);

    // Validate attributes only if product defines them
    for (const attr of attributes) {
      const config = applicableVariants.find((v) => v === attr.key);

      if (!config) {
        return res.status(400).json({
          message: `Invalid attribute: ${attr.key}`,
        });
      }
    }

    // Prevent duplicate variant (same attributes)
    const existingVariants = await Varient.find({ product });

    for (const v of existingVariants) {
      const isSame =
        v.attributes.length === attributes.length &&
        v.attributes.every((a) =>
          attributes.some((b) => b.key === a.key && b.value === a.value)
        );

      if (isSame) {
        return res.status(400).json({
          message: "Variant with same attributes already exists",
        });
      }
    }

    // Create variant - MOVED OUTSIDE THE LOOP
    const variant = await Varient.create({
      product,
      sku,
      price,
      selling_price,
      attributes,
      stock,
      isActive,
      images: allImages,
    });

    // Optional: initial stock entry
    if (stock?.length) {
      const inventoryEntries = stock.map((s) => ({
        variant: variant._id,
        warehouse: s.warehouse,
        type: "INITIAL_STOCK",
        operationType: "IN",
        quantity: s.stock,
        createdBy: req.user._id,
      }));

      await InventoryEntry.insertMany(inventoryEntries);
    }

    return res.status(201).json({
      message: "Variant created successfully",
      data: variant,
    });
  } catch (error) {
    console.error("Create Variant Error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getVarients = async (req, res) => {
  try {
    const { product, active } = req.query;
    console.log("product", product);

    const filter = {};
    if (product) filter.product = product;
    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;

    const varients = await Varient.find(filter)
      .populate("product", "name slug")
      .populate("stock.warehouse", "name")
      .sort("-createdAt");

    return res.json({ data: varients });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getVarientById = async (req, res) => {
  try {
    const { id } = req.params;

    const varient = await Varient.findById(id)
      .populate("product", "name slug")
      .populate("stock.warehouse", "name");

    if (!varient) {
      return res.status(404).json({ message: "Variant not found" });
    }

    return res.json({ data: varient });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updateVarient = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      sku,
      price,
      attributes = [],
      stock = [],
      isActive,
      selling_price,
      imageUrls,
    } = req.body;

    const variant = await Varient.findById(id);
    if (!variant) {
      return res.status(404).json({ message: "Variant not found" });
    }

    // SKU uniqueness check
    if (sku && sku !== variant.sku) {
      const exists = await Varient.findOne({
        sku,
        _id: { $ne: id },
      });

      if (exists) {
        return res.status(400).json({ message: "SKU already exists" });
      }

      variant.sku = sku;
    }

    // Fetch product
    const productDoc = await Product.findById(variant.product);
    if (!productDoc) {
      return res.status(404).json({ message: "Product not found" });
    }

    const applicableVariants = productDoc.applicable_variants || [];

    // ===== VALIDATION ONLY IF ATTRIBUTES ARE BEING UPDATED =====
    if (attributes.length > 0) {
      for (const attr of attributes) {
        const config = applicableVariants.find((v) => v === attr.key);

        if (!config) {
          return res.status(400).json({
            message: `Invalid attribute: ${attr.key}`,
          });
        }
      }

      // Prevent duplicate variant (same attributes)
      const existingVariants = await Varient.find({
        product: variant.product,
        _id: { $ne: id },
      });

      for (const v of existingVariants) {
        const isSame =
          v.attributes.length === attributes.length &&
          v.attributes.every((a) =>
            attributes.some((b) => b.key === a.key && b.value === a.value)
          );

        if (isSame) {
          return res.status(400).json({
            message: "Variant with same attributes already exists",
          });
        }
      }
    }

    const uploadedImages = req.files
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];
    console.log("up", uploadedImages);
    const urlImages = imageUrls
      ? Array.isArray(imageUrls)
        ? imageUrls
        : [imageUrls]
      : [];

    if (uploadedImages.length > 0 || urlImages.length > 0) {
      if (uploadedImages?.length > 0) {
        deleteFiles(variant.images);
      }
      variant.images = [...uploadedImages, ...urlImages];
    }

    // Apply updates
    if (price !== undefined) variant.price = price;
    if (selling_price !== undefined) variant.selling_price = selling_price;
    if (Array.isArray(attributes) && attributes.length > 0)
      variant.attributes = attributes;
    // Only update stock if it has meaningful data
    if (Array.isArray(stock) && stock.length > 0) variant.stock = stock;
    if (typeof isActive === "boolean") variant.isActive = isActive;

    await variant.save();

    return res.json({
      message: "Variant updated successfully",
      data: variant,
    });
  } catch (error) {
    console.error("Update Variant Error:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const deleteVarient = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid variant id" });
    }

    // 1. Find variant (needed for images)
    const variant = await Varient.findById(id);
    if (!variant) {
      return res.status(404).json({ message: "Variant not found" });
    }

    // 2. Delete inventory entries linked to this variant
    await InventoryEntry.deleteMany({ variant: id });

    // 3. Delete variant images from uploads
    if (variant.images?.length) {
      deleteFiles(variant.images);
    }

    // 4. Delete variant
    await Varient.findByIdAndDelete(id);

    return res.status(200).json({ message: "Variant deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getVarientsWithVarient = async (req, res) => {
  try {
    console.log("ghjklfghjkl");
    const { id } = req.params;
    const variant = await Varient.findById(id);

    if (!variant) {
      return res.status(404).json({ message: "Variant not found" });
    }
    const variants = await Varient.find({
      product: variant.product,
    });

    return res.status(200).json({
      success: true,
      product: variant.product,
      count: variants.length,
      variants,
    });
  } catch (error) {
    console.error("Error fetching variants:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching variants",
    });
  }
};
