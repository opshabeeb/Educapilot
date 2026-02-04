import mongoose from "mongoose";
import Product from "../modals/Product.js";
import Category from "../modals/Category.js";
import { deleteFiles } from "../helpers/file.js";
import Varients from "../modals/Varients.js";
import InventoryEntry from "../modals/Inventory.js"

// Simple slug generator
const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

// Product Controller
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      isActive,
      minimum_order_quantity,
      minimum_shipping_days,
      maximum_shipping_days,
      applicable_variants,
      brand,
      imageUrls,
      main_image,
    } = req.body;

    const cat = await Category.findById(category);
    if (!cat) return res.status(400).json({ message: "Category not found" });

    // Generate slug
    const slug = slugify(name);

    let mainImage = null;
    console.log("rf", req.files);
    // Case 1: main image uploaded via multer
    if (req.files?.main_image?.length > 0) {
      mainImage = `/uploads/${req.files.main_image[0].filename}`;
    }

    // Case 2: main image provided as URL
    if (!mainImage && main_image) {
      mainImage = main_image;
    }

    if (!mainImage) {
      return res.status(400).json({ message: "Main image is required" });
    }

    // Collect images from uploaded files
    const uploadedImages = req.files.images
      ? req.files.images.map((file) => `/uploads/${file.filename}`)
      : [];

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

    // Combine both uploaded files and URLs
    const allImages = [...uploadedImages, ...urlImages];

    // Create product
    const product = await Product.create({
      name,
      slug,
      category: cat._id,
      main_image: mainImage,
      minimum_order_quantity,
      minimum_shipping_days,
      maximum_shipping_days,
      applicable_variants: applicable_variants || [],
      description,
      images: allImages,
      brand,
      isActive: isActive ?? true,
    });

    return res.status(201).json({
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error", error });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      description,
      isActive,
      brand,
      applicable_variants,
      minimum_order_quantity,
      minimum_shipping_days,
      maximum_shipping_days,
      imageUrls,
      main_image,
    } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Update category
    if (category) {
      const cat = await Category.findById(category);
      if (!cat) return res.status(400).json({ message: "Category not found" });
      product.category = cat._id;
    }

    // Update basic fields
    if (name) {
      product.name = name;
      product.slug = slugify(name);
    }
    if (description !== undefined) product.description = description;
    if (isActive !== undefined) product.isActive = isActive;
    if (brand !== undefined) product.brand = brand;

    // Handle main image
    let newMainImage = null;
    if (req.files?.main_image?.length > 0) {
      newMainImage = `/uploads/${req.files.main_image[0].filename}`;
    }
    if (!newMainImage && main_image) {
      newMainImage = main_image;
    }
    if (newMainImage) {
      if (product.main_image && product.main_image !== newMainImage) {
        deleteFiles([product.main_image]);
      }
      product.main_image = newMainImage;
    }

    const uploadedImages = req.files?.images
      ? req.files.images.map((file) => `/uploads/${file.filename}`)
      : [];

    // URL gallery images
    const urlImages = imageUrls
      ? Array.isArray(imageUrls)
        ? imageUrls
        : [imageUrls]
      : [];

    if (uploadedImages.length > 0 || urlImages.length > 0) {
      if (uploadedImages?.length > 0) {
        deleteFiles(product.images);
      }
      product.images = [...uploadedImages, ...urlImages];
    }
    product.minimum_order_quantity =
      minimum_order_quantity || product.minimum_order_quantity;
    product.minimum_shipping_days =
      minimum_shipping_days || product.minimum_shipping_days;
    product.maximum_shipping_days =
      maximum_shipping_days || product.maximum_shipping_days;

    product.applicable_variants =
      applicable_variants || product.applicable_variants;

    await product.save();

    return res.status(200).json({
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const getProducts = async (req, res) => {
  try {
    let { page, limit, search, category, active } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    let skip = (page - 1) * limit;

    const filter = {};
    if (category) filter.category = category;
    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;
    if (search) filter.name = { $regex: search, $options: "i" };

    // Get products
    const products = await Product.find(filter)
      .populate("category", "name parent")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count
    const total = await Product.countDocuments(filter);
    const pages = Math.ceil(total / limit);

    // Add variant count to each product
    const productsWithVariantCount = await Promise.all(
      products.map(async (product) => {
        const variantCount = await Varients.countDocuments({
          product: product._id,
        });
        return {
          ...product,
          variantCount,
        };
      })
    );

    // Return with pagination info
    return res.json({
      data: productsWithVariantCount,
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate("category", "name");
    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.json({ data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({ slug }).populate({
      path: "category",
      select: "name parent",
      populate: {
        path: "parent",
        select: "name",
      },
    });

    if (!product) return res.status(404).json({ message: "Product not found" });
    return res.json({ data: product });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

// export const updateProduct = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const product = await Product.findById(id);
//     if (!product) return res.status(404).json({ message: "Product not found" });

//     const { name, slug, category, description, isActive } = req.body;
//     console.log("bbb", req.body);

//     if (category) {
//       const cat = await Category.findById(category);
//       if (!cat) return res.status(400).json({ message: "category not found" });
//       product.category = cat._id;
//     }

//     product.name = name || product.name;
//     product.isActive =
//       typeof isActive === "boolean" ? isActive : product.isActive;
//     product.description = description || product.description;

//     // Handle slug
//     if (slug) {
//       product.slug = slugify(slug);
//     } else if (name && !slug) {
//       product.slug = slugify(name);
//     }

//     if (req.files && req.files.length > 0) {
//       // Delete old images if any
//       if (product.images && product.images.length > 0) {
//         deleteFiles(product.images); // implement deleteFiles to remove files from /uploads
//       }

//       // Save new images paths
//       product.images = req.files.map((file) => `/uploads/${file.filename}`);
//     }

//     await product.save();
//     console.log("updated product", product);
//     const updated = await Product.findById(id).populate("category", "name");
//     return res.json({ message: "Product updated", data: product });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ error: "server error" });
//   }
// };

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid product id" });
    }

    // 1. Find product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2. Find all variants of this product
    const variants = await Varients.find({ product: id });

    const variantIds = variants.map((v) => v._id);

    // 3. Delete inventory entries linked to variants
    await InventoryEntry.deleteMany({
      variant: { $in: variantIds },
    });

    // 4. Delete variant images
    variants.forEach((variant) => {
      if (variant.images?.length) {
        deleteFiles(variant.images);
      }
    });

    // 5. Delete product images
    const productImages = [
      product.main_image,
      ...(product.images || []),
    ].filter(Boolean);

    if (productImages.length) {
      deleteFiles(productImages);
    }

    // 6. Delete variants
    await Varients.deleteMany({ product: id });

    // 7. Delete product
    await Product.findByIdAndDelete(id);

    return res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export default {
  createProduct,
  getProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  deleteProduct,
};
