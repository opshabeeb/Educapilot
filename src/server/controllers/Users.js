import {
  comparePassword,
  createToken,
  hashedPassword,
} from "../helpers/auth.js";
import Users from "../modals/Users.js";

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exist = await Users.findOne({ email });
    if (exist) {
      return res
        .status(400)
        .json({ message: "User already exist , Please Login" });
    }
    const hashed = await hashedPassword(password);
    const user = await Users.create({ name, email, password: hashed });
    return res.status(201).json({ message: "signup successful" });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Users.findOne({ email });
    if (!user || user.status === "suspended") {
      return res
        .status(401)
        .json({ message: "Access denied or invalid credentials" });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = await createToken({ _id: user._id });
    if (!token) {
      return res.status(400).json({ message: "token creation failed" });
    }
    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ message: "login failed due to server error" });
  }
};

export const fetchAllUsers = async (req, res) => {
  try {
    let { page = 1, limit = 10, search } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const filter = {};
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }
    const total = await Users.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const users = await Users.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    if (!users) {
      return res.status(404).json({ message: "users not found" });
    }
    return res.status(200).send({
      message: "data fetched successfully",
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error" });
  }
};

export const fetchUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await Users.findById(id);
    return res
      .status(200)
      .json({ message: "fetched successfully", data: user });
  } catch (error) {
    return res.status(500).json({ message: "server error" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, status, role } = req.body;

    const user = await Users.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Check email uniqueness
    if (email && email !== user.email) {
      const emailExists = await Users.findOne({ email });
      if (emailExists)
        return res.status(400).json({ message: "Email already in use" });
    }

    const updatedData = {
      name,
      email,
      status,
      role,
    };

    // ✅ Only update password if provided
    if (password && password.trim() !== "") {
      updatedData.password = await hashedPassword(password);
    }

    const updatedUser = await Users.findByIdAndUpdate(id, updatedData, {
      new: true,
    }).select("-password");

    return res.status(200).json({
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await Users.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await Users.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = user.status === "active" ? "restricted" : "active";

    await user.save();

    return res.status(200).json({
      message: `User status updated to ${user.status}`,
      data: user,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
