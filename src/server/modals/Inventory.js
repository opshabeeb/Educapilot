import mongoose from "mongoose";

const inventoryEntrySchema = new mongoose.Schema(
  {
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Varient",
      required: true,
    },
    warehouse: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Warehouse",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "INITIAL_STOCK",
        "PURCHASE",
        "SALE",
        "RETURN",
        "DAMAGED",
        "ADJUSTMENT",
      ],
      required: true,
    },
    operationType: {
      type: String,
      enum: ["IN", "OUT"],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    // For linking to orders or purchase orders
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "referenceModel",
    },
    referenceModel: {
      type: String,
      enum: ["Order", "PurchaseOrder", null],
    },
  },
  { timestamps: true }
);

// Indexes for better query performance
inventoryEntrySchema.index({ variant: 1, warehouse: 1 });
inventoryEntrySchema.index({ createdAt: -1 });

export default mongoose.model("InventoryEntry", inventoryEntrySchema);
