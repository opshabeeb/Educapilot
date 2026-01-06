import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      enum: ["COD", "ONLINE", "WALLET", "CARD", "UPI"],
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    transactionId: String,
    paymentGateway: String, // e.g., "Razorpay", "Stripe"
    paidAt: Date,
    refundedAt: Date,
    refundAmount: Number,
  },
  { _id: false }
);

export default paymentSchema;