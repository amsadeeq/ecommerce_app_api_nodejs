import mongoose from "mongoose";
import { addCommonVirtuals } from "../helpers/mongoose-plugin.js";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
  },
});

categorySchema.plugin(addCommonVirtuals);

export const Category = mongoose.model("Category", categorySchema);
