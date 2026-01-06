import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    brand: { type: String, default: "" },
    description: { type: String },
    main_image: { type: String },
    images: [String],
    isActive: { type: Boolean, default: true },
    minimum_order_quantity: {
      type: Number,
      default: 1,
    },
    minimum_shipping_days: {
      type: Number,
      default: 1,
    },
    maximum_shipping_days: {
      type: Number,
      default: 7,
    },
    applicable_variants: [{ type: String, enum: ["weight", "size", "color"] }],
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
