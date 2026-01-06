import mongoose from "mongoose";
import Address from "../modals/Address.js";
export const createAddress = async (req, res) => {
  try {
    const userId = req.user?._id || req.body.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      fullName,
      phone,
      addressLine1,
      street,
      city,
      state,
      zipCode,
      country = "USA",
      addressType = "home",
      isDefault = false,
    } = req.body;
    if (isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }

    const address = await Address.create({
      userId,
      fullName,
      phone,
      addressLine1,
      street,
      city,
      state,
      zipCode,
      country,
      addressType,
      isDefault,
    });

    return res.status(201).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getAddresses = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1"), 1);
    const limit = Math.max(parseInt(req.query.limit || "20"), 1);
    const skip = (page - 1) * limit;

    const queryUserId = req.query.userId;
    let userId;

    const [total, addresses] = await Promise.all([
      Address.countDocuments({ userId }),
      Address.find({ userId })
        .sort({ isDefault: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    return res
      .status(200)
      .json({ data: addresses, meta: { page, limit, total } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get single address by id
export const getAddressById = async (req, res) => {
  try {
    const { id } = req.params;

    const address = await Address.findById(id);
    if (!address) return res.status(404).json({ message: "Address not found" });

    // Only owner or admin can view
    if (
      req.user?.role !== "admin" &&
      address.userId.toString() !== req.user?._id?.toString()
    )
      return res.status(401).json({ message: "Unauthorized" });

    return res.status(200).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Update address
export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;

    const address = await Address.findById(id);
    if (!address) return res.status(404).json({ message: "Address not found" });

    if (
      req.user?.role !== "admin" &&
      address.userId.toString() !== req.user?._id?.toString()
    )
      return res.status(401).json({ message: "Unauthorized" });

    const updates = { ...req.body };
    if (updates.isDefault === true) {
      await Address.updateMany(
        { userId: address.userId },
        { $set: { isDefault: false } }
      );
    }

    const updated = await Address.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    return res.status(200).json(updated);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Delete address
export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    const address = await Address.findById(id);
    if (!address) return res.status(404).json({ message: "Address not found" });

    if (
      req.user?.role !== "admin" &&
      address.userId.toString() !== req.user?._id?.toString()
    )
      return res.status(401).json({ message: "Unauthorized" });

    const wasDefault = address.isDefault;
    await address.remove();

    // If deleted address was default, set another address as default (most recent)
    if (wasDefault) {
      const other = await Address.findOne({ userId: address.userId }).sort({
        _id: -1,
      });
      if (other) {
        other.isDefault = true;
        await other.save();
      }
    }

    return res.status(200).json({ message: "Address deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Set an address as default for the user
export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid id" });

    const address = await Address.findById(id);
    if (!address) return res.status(404).json({ message: "Address not found" });

    if (
      req.user?.role !== "admin" &&
      address.userId.toString() !== req.user?._id?.toString()
    )
      return res.status(401).json({ message: "Unauthorized" });

    await Address.updateMany(
      { userId: address.userId },
      { $set: { isDefault: false } }
    );
    address.isDefault = true;
    await address.save();

    return res.status(200).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getAddressByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("user", id);
    const address = await Address.find({ userId: id });
    console.log(address);
    if (address.length === 0) {
      return res.status(404).json({ message: "data not found" });
    }
    return res
      .status(200)
      .json({ message: "data fetched successfully", data: address });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "server error" });
  }
};

export const createAddressByAdmin = async (req, res) => {
  try {
    const {
      userId,
      fullName,
      phone,
      street,
      city,
      state,
      zipCode,
      country = "USA",
      addressType = "home",
      isDefault = false,
    } = req.body;
    if (isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }

    const address = await Address.create({
      userId,
      fullName,
      phone,
      street,
      city,
      state,
      zipCode,
      country,
      addressType,
      isDefault,
    });

    return res.status(201).json(address);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};
