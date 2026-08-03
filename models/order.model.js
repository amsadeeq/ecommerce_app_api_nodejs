import mongoose from "mongoose";
import { addCommonVirtuals } from "../helpers/mongoose-plugin.js";
import { orderStatus } from "../constants/order.constants.js";

const orderItemSchema = mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"],
    max: [999, "Quantity cannot exceed 999"],
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"],
  },
});

const orderSchema = mongoose.Schema(
  {
    oderItems: [orderItemSchema],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: {
        values: orderStatus,
        message:
          "Status must be one of: pending, processing, shipped, delivered, cancelled",
      },
      default: "pending",
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
  },
  { timestamps: true },
);

// return id property. better than _id for front-end usage
orderSchema.plugin(addCommonVirtuals);

// calculate total price before saving the order
orderSchema.methods.calculateTotalPrice = function () {
  return this.oderItems.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
};

//pre-save hook or middleware to calculate total price before saving the order document.
// this ensures that the totalPrice field is always up-to-date based on the order items.
orderSchema.pre("save", async function () {
  if (this.isModified("oderItems") || !this.totalPrice) {
    this.totalPrice = this.calculateTotalPrice();
  } // Recalculate total price if order items are modified or if totalPrice is not set
});

export const OrderModel = mongoose.model("Order", orderSchema);
