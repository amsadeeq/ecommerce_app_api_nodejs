import mongoose from "mongoose";
import { addCommonVirtuals } from "../helpers/mongoose-plugin.js";

const productSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minLength: [3, "Product name must be at least 3 characters"],
      maxLength: [100, "Product name cannot exceed 100 characters"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product category is required"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Product price cannot be negative"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
      minLength: [3, "Product description must be at least 3 characters"],
      maxLength: [1000, "Product description cannot exceed 1000 characters"],
    },
    image: {
      type: [String],
      required: [true, "At least one Product image is required"],
    },
    countInStock: {
      type: Number,
      required: [true, "Product countInStock is required"],
      min: [0, "Product countInStock cannot be negative"],
      max: [99999, "Product countInStock cannot exceed 1000"],
      default: 0,
    },
    rating: {
      average: {
        type: Number,
        default: 5,
        min: [1, "Rating cannot be less than 1 Star"],
        max: [5, "Rating cannot exceed 5 Stars"],
      },
      count: {
        type: Number,
        default: 0,
        min: [0, "Rating count cannot be negative"],
      },
    },
    views: {
      type: Number,
      default: 0,
      min: [0, "Views count cannot be negative"],
    },
    sold: {
      type: Number,
      default: 0,
      min: [0, "Sold count cannot be negative"],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

productSchema.plugin(addCommonVirtualsnVirtuals);

export const ProductModel = mongoose.model("Product", productSchema);
