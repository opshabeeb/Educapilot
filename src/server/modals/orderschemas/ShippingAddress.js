import mongoose from "mongoose";

const shippingAddressSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
     
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    addressLine1: {
      type: String,
      required: true,
    },
    addressLine2: {
      type: String,
      default: "",
    },
    city: {
      type: String,
    },
    district: String,
    state: {
      type: String,
      required: true,
    },
    pincode: {
      type: String,
      required: true,
      validate: {
        validator: function (v) {
          return /^\d{6}$/.test(v); // Indian pincode validation
        },
        message: "Invalid pincode",
      },
    },
    country: {
      type: String,
      default: "India",
    },
    landmark: String,
  },
  { _id: false }
);

export default shippingAddressSchema;
