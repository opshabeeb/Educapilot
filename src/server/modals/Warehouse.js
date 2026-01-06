import mongoose from "mongoose";

const warehouseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    contact: {
      name: String,
      phone: String,
      email: String,
    },

    address: {
      addressLine1: String,
      addressLine2: String,
      city: String,
      district: String,
      state: String,
      pincode: String,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Warehouse", warehouseSchema);
