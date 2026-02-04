import Tags from "../modals/Tags.js";

// Simple slug generator
const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");


export const createTags = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;
    const slug = slugify(name);
    const tag = await Tags.create({ name, slug, isActive, description });
    return res.status(201).json({ message: "Tag created", tag });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error", error });
  }
};


export const getAllTags = async (req, res) => {
  try {
    let { page = 1, limit = 10, search } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    const tags = await Tags.find(query).skip(skip).limit(limit);
    const total = await Tags.countDocuments(query);

    res.status(200).json({
      message: "Fetched successfully",
      data: tags,
      pagination: {
        page,
        limit,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error", error });
  }
};


export const updateTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    // Build update object
    const updateData = { description, isActive };
    if (name) {
      updateData.name = name;
      updateData.slug = slugify(name);
    }

    const updatedTag = await Tags.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedTag) {
      return res.status(404).json({ message: "Tag not found" });
    }

    res.status(200).json({ message: "Tag updated successfully", data: updatedTag });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error });
  }
};

export const deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedTag = await Tags.findByIdAndDelete(id);

    if (!deletedTag) {
      return res.status(404).json({ message: "Tag not found" });
    }

    res.status(200).json({ message: "Tag deleted successfully", data: deletedTag });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error });
  }
};
