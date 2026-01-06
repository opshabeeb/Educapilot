import mongoose from "mongoose";
import orderItemSchema from "./orderschemas/orderItem.js";
import shippingAddressSchema from "./orderschemas/ShippingAddress.js";
import paymentSchema from "./orderschemas/PaymentMethod.js";


const statusHistorySchema = new mongoose.Schema(
  {
    status: { 
      type: String, 
      required: true 
    },
    timestamp: { 
      type: Date, 
      default: Date.now 
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    notes: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: function(v) {
          return v && v.length > 0;
        },
        message: "Order must have at least one item"
      }
    },

    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },

    billingAddress: shippingAddressSchema, // Optional separate billing address

    payment: {
      type: paymentSchema,
      required: true,
    },

    orderStatus: {
      type: String,
      enum: [
        "PENDING",
        "CONFIRMED",
        "PROCESSING",
        "PACKED",
        "SHIPPED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED",
        "RETURNED",
        "REFUNDED",
      ],
      default: "PENDING",
      index: true,
    },

    statusHistory: [statusHistorySchema],

    pricing: {
      subtotal: { 
        type: Number, 
        required: true,
        min: 0
      },
      shippingCharge: { 
        type: Number, 
        default: 0,
        min: 0
      },
      tax: { 
        type: Number, 
        default: 0,
        min: 0
      },
      discount: { 
        type: Number, 
        default: 0,
        min: 0
      },
      totalAmount: { 
        type: Number, 
        required: true,
        min: 0
      },
    },

    // Shipping Information
    shipping: {
      trackingNumber: String,
      carrier: String, // e.g., "Delhivery", "BlueDart"
      estimatedDeliveryDate: Date,
      shippedAt: Date,
      deliveredAt: Date,
    },

    // Cancellation/Return
    cancellation: {
      reason: String,
      cancelledBy: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "cancellation.cancelledByModel",
      },
      cancelledByModel: {
        type: String,
        enum: ["User", "Admin"],
      },
      cancelledAt: Date,
    },

    return: {
      reason: String,
      requestedAt: Date,
      approvedAt: Date,
      completedAt: Date,
      status: {
        type: String,
        enum: ["PENDING", "APPROVED", "REJECTED", "COMPLETED"],
      },
    },

    notes: {
      customer: String,
      admin: String,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for performance
orderSchema.index({ createdAt: -1 });
orderSchema.index({ "customer": 1, "createdAt": -1 });
orderSchema.index({ "orderStatus": 1, "createdAt": -1 });

// // Pre-save hook to generate order number
// orderSchema.pre("save", async function (next) {
//   if (this.isNew && !this.orderNumber) {
//     const date = new Date();
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
    
//     const count = await mongoose.model("Order").countDocuments({
//       createdAt: {
//         $gte: new Date(year, date.getMonth(), 1),
//         $lt: new Date(year, date.getMonth() + 1, 1)
//       }
//     });
    
//     this.orderNumber = `ORD${year}${month}${String(count + 1).padStart(5, "0")}`;
//   }
  
//   // Add to status history on status change
//   if (this.isModified("orderStatus")) {
//     this.statusHistory.push({
//       status: this.orderStatus,
//       timestamp: new Date(),
//       updatedBy: this.updatedBy || this.createdBy,
//     });
//   }
  
//   next();
// });

// Virtual for order age
orderSchema.virtual("orderAge").get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24));
});

export default mongoose.model("Order", orderSchema);