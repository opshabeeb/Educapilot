import mongoose from "mongoose";

const variantAttributeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true }, //  weight, size, color
    value: { type: String, required: true }, //  100g, M, Red
  },
  { _id: false }
);

const warehouseStockSchema = new mongoose.Schema(
  {
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    stock: { type: Number, required: true, default: 0 },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sku: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    selling_price:{type:Number,required:true},
    stock: [warehouseStockSchema],
    attributes: [variantAttributeSchema], // specific variant attributes
    isActive: { type: Boolean, default: true },
    images:[String],
  },
  { timestamps: true }
);

export default mongoose.model("Varient", variantSchema);
