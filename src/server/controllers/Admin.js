import Admin from "../modals/Admin.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  comparePassword,
  createToken,
  hashedPassword,
} from "../helpers/auth.js";
import passport from "passport";

export const registerAdmin = async (req, res) => {
  try {
    const { username, password, role, status, createdBy } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "username and password are required" });
    }

    const existing = await Admin.findOne({ username });
    if (existing)
      return res.status(400).json({ message: "Admin already exists" });
    const hashed = await hashedPassword(password);

    const admin = new Admin({
      username,
      password: hashed,
      role,
      status,
      createdBy,
    });
    await admin.save();

    return res.status(201).json({
      message: "Admin created",
      data: { id: admin._id, username: admin.username, role: admin.role },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

// Login controller using Passport-Local and session
export const loginAdmin = (req, res, next) => {
  passport.authenticate("local", (err, admin, info) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Server error", error: err });
    }

    if (!admin) {
      // Authentication failed
      return res
        .status(400)
        .json({ message: info.message || "Invalid credentials" });
    }

    // Log in the user (stores session)
    req.login(admin, (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Login failed", error: err });
      }

      // Successful login
      return res.json({
        message: "Login successful",
        admin: {
          id: admin._id,
          username: admin.username,
          role: admin.role,
        },
      });
    });
  })(req, res, next);
};

export const logoutAdmin = (req, res) => {
  req.logout(() => {
    res.json({ message: "Logged out successfully" });
  });
};

export const getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().select("username status");
    return res.json({ admins });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const getAdminById = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = await Admin.findById(id).select("username status");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    return res.json({ admin });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const updateAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = { ...req.body };

    if (updates.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(updates.password, salt);
    }

    const admin = await Admin.findByIdAndUpdate(id, updates, {
      new: true,
    }).select("username status");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    return res.json({ message: "Admin updated", admin });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("dleee", id);
    const admin = await Admin.findByIdAndDelete(id).select("username status");
    if (!admin) return res.status(404).json({ message: "Admin not found" });
    return res.json({ message: "Admin deleted", admin });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const getAuth = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthoraized" });
  }
  res.send(req.user);
};

// adminRouter.get("/auth", (req, res) => {
//   if (!req.user) {
//     throw new Error(errorTypes.UnauthorizedError);
//   }
//   res.send(req.user);
// });

export const fetchAllAdmins = async (req, res) => {
  try {
    let { search, page = 1, limit = 10 } = req.query;
    page = parseInt(page);
    limit = parseInt(limit);
    const filter = {};
    if (search) {
      filter.username = { $regex: search, $options: "i" };
    }
    const total = await Admin.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const admins = await Admin.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    if (!admins || admins.length === 0) {
      return res.status(404).json({ message: "data not found" });
    }
    return res.status(200).json({
      message: "fetched successfully",
      data: admins,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "server error", error });
  }
};
