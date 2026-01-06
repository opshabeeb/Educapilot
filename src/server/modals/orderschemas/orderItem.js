import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Varient", // Fixed typo: "Varient" → "Variant"
      required: true,
    },
    productName: { 
      type: String, 
      required: true 
    },
    variantSku: { 
      type: String, 
      required: true 
    },
    variantAttributes: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    quantity: { 
      type: Number, 
      required: true, 
      min: 1 
    },
    price: { 
      type: Number, 
      required: true,
      min: 0
    },
    subtotal: { 
      type: Number, 
      required: true,
      min: 0
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
    },
  },
  { _id: true }
);

export default orderItemSchema;