import express from "express";
import { Category } from "../models/category.model.js";
import { adminOnly } from "../middleware/roles.middleware.js";

const router = express.Router();

// Create a new category using .post() method
router.post("/", adminOnly, async (req, res) => {
  try {
    if (!req.body.name || req.body.name.trim().length < 3) {
      return res.status(400).send({
        message:
          "Category name is required and should be at least 3 characters long.",
      });
    }
    const newCategory = await Category.create({
      name: req.body.name,
    });
    return res.status(201).send(newCategory);
  } catch (err) {
    return res.status(400).send({ message: err.message });
  }
});

// Get all categories using .get() method
router.get("/", async (req, res) => {
  try {
    const categoryList = await Category.find();
    if (!categoryList || categoryList.length === 0) {
      return res.status(404).send({ message: req.t("categoryNotFound") });
    }
    return res.status(200).send(categoryList);
  } catch (err) {
    return res.status(400).send({ message: err.message });
  }
});

// Delete a category by ID using .delete() method
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const categoryDel = await Category.findByIdAndDelete(req.params.id);
    if (!categoryDel) {
      return res.status(404).send({ message: req.t("categoryNotFound") });
    }
    return res
      .status(200)
      .send({ message: req.t("categoryDeletedSuccessfully") });
  } catch (err) {
    return res.status(400).send({ message: err.message });
  }
});

// Update a category by ID using .put() method
router.put("/:id", adminOnly, async (req, res) => {
  try {
    const categoryUpdate = await Category.findByIdAndUpdate(req.params.id, {
      name: req.body.name,
    });
    if (!categoryUpdate) {
      return res.status(404).send({ message: req.t("categoryNotFound") });
    }
    return res
      .status(200)
      .send({ message: req.t("categoryUpdatedSuccessfully") });
  } catch (err) {
    return res.status(400).send({ message: err.message });
  }
});

// export the router to be used in index.js
export default router;
