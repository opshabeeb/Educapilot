import Category from "../modals/Category.js";

export const createCategory = async (req, res) => {
  try {
    const { name, parent, isActive } = req.body;
    console.log("req.body", req.body);

    if (!name) return res.status(400).json({ message: "name is required" });

    const existing = await Category.findOne({ name });
    if (existing)
      return res
        .status(400)
        .json({ message: "Category with this name already exists" });

    let level = 1;
    let parentId = null;

    if (parent) {
      const parentCat = await Category.findById(parent);
      if (!parentCat)
        return res.status(400).json({ message: "Parent category not found" });
      level = (parentCat.level || 1) + 1;
      parentId = parentCat._id;
    }

    const category = await Category.create({
      name,
      level,
      parent: parentId,
      isActive: isActive ?? true,
    });

    return res
      .status(201)
      .json({ message: "Category created successfully", data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const getCategories = async (req, res) => {
  try {
    let { active, page = 1, limit = 10, search } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const filter = {};

    // Filter by active status
    if (active === "true") filter.isActive = true;
    if (active === "false") filter.isActive = false;

    // Search by category name (case-insensitive)
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    // Total count for pagination
    const total = await Category.countDocuments(filter);

    // Calculate total pages
    const totalPages = Math.ceil(total / limit);

    // Fetch categories with pagination and populate parent
    const categories = await Category.find(filter)
      .populate("parent", "name")
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return res.json({
      data: categories,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Server error" });
  }
};

export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id).populate("parent", "name");
    if (!category)
      return res.status(404).json({ message: "Category not found" });
    return res.json({ data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, parent, isActive } = req.body;

    const category = await Category.findById(id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    if (name && name !== category.name) {
      const clash = await Category.findOne({ name });
      if (clash && String(clash._id) !== String(id))
        return res
          .status(400)
          .json({ message: "Another category with this name already exists" });
      category.name = name;
    }

    if (typeof isActive === "boolean") category.isActive = isActive;

    if (parent) {
      if (String(parent) === String(id))
        return res
          .status(400)
          .json({ message: "Category cannot be its own parent" });
      const parentCat = await Category.findById(parent);
      if (!parentCat)
        return res.status(400).json({ message: "Parent category not found" });
      category.parent = parentCat._id;
      category.level = (parentCat.level || 1) + 1;
    } else if (parent === null) {
      // explicit remove parent
      category.parent = null;
      category.level = 1;
    }

    await category.save();
    const updated = await Category.findById(id).populate("parent", "name");
    return res.json({ message: "Category updated", data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByIdAndDelete(id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });
    return res.json({ message: "Category deleted", data: category });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export const getChildren = async (req, res) => {
  try {
    const { id } = req.params;
    const children = await Category.find({ parent: id }).sort({ name: 1 });
    return res.json({ data: children });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "server error" });
  }
};

export default {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getChildren,
};
