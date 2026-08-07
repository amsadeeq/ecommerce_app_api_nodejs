import express from "express";
import { ProductModel } from "../models/product.model.js";
import { handleRouteError } from "../helpers/error-handling.js";
import {
  getFileURL,
  handleUploadError,
  uploadMultiple,
  deleteCloudinaryImage,
} from "../middleware/upload.middleware.js";
import { adminOnly, userAndAdmin } from "../middleware/roles.middleware.js";
import {
  createProductValidation,
  updateProductValidation,
  handleValidationErrors,
} from "../validators/product.validator.js";

const router = express.Router();

router.post(
  "/",
  adminOnly,
  uploadMultiple,
  handleUploadError,
  createProductValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const files = req.files?.images || req.files?.image || [];
      const imageURLs = Array.isArray(files)
        ? files.map((file) => getFileURL(req, file))
        : [];

      let newProduct = new ProductModel({
        title: req.body.title,
        category: req.body.category,
        price: parseFloat(req.body.price),
        description: req.body.description,
        countInStock: parseInt(req.body.countInStock),
        image: imageURLs,
      });
      newProduct = await newProduct.save();
      return res.status(201).json({
        success: true,
        message: req.t("productCreatedSuccessfully"),
        data: newProduct,
      });
    } catch (err) {
      handleRouteError(err, res);
    }
  },
);

router.get("/", userAndAdmin, async (req, res) => {
  try {
    const search = req.query.search; // creating search by title and description
    const categoryId = req.query.categoryId; // creating filer by CategoryID

    // Pagination Params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // page 1 = 1-1 * 10 => 0
    // page 2 = 2-1 * 10 => 10
    // page 3 = 3-1 * 10 => 20

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (categoryId) {
      filter.category = categoryId;
    }

    const totalCount = await ProductModel.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    const productList = await ProductModel.find(filter)
      .populate("category")
      .skip(skip)
      .limit(limit);

    const sharedDataResponse = {
      search,
      categoryId,
      page: page,
      limit: limit,
      totalPages: totalPages,
      totalCount: totalCount,
      hasNextPage: hasNextPage,
      hasPrevPage: hasPrevPage,
    };

    if (!productList || productList.length === 0) {
      return res.status(404).json({
        success: false,
        message: req.t("productNotFound"),
        data: [],
        ...sharedDataResponse,
      });
    }
    res.send({
      success: true,
      data: productList,
      ...sharedDataResponse,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

router.get("/:id", userAndAdmin, async (req, res) => {
  try {
    const product = await ProductModel.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true },
    ).populate("category");

    if (!product) {
      return res.status(401).send({
        success: false,
        message: req.t("productNotFound"),
      });
    }
    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// route api to delete a product by ID
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const product = await ProductModel.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).send({
        success: false,
        message: req.t("productNotFound"),
      });
    }

    if (product.image && product.image.length > 0) {
      await Promise.all(
        product.image.map((image) => deleteCloudinaryImage(image)),
      );
    }

    return res.status(200).send({
      success: true,
      message: req.t("productDeletedSuccessfully"),
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// route to handle product update by ID
router.put(
  "/:id",
  adminOnly,
  uploadMultiple,
  handleUploadError,
  updateProductValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      // checking for existing product by ID
      const existingProduct = await ProductModel.findById(req.params.id);
      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: req.t("productNotFound"),
        });
      }

      //Prepare the update data
      const updateData = {};

      //Only update fields that are provided in the request body
      if (req.body.title !== undefined) updateData.title = req.body.title;
      if (req.body.category !== undefined)
        updateData.category = req.body.category;
      if (req.body.price !== undefined)
        updateData.price = parseFloat(req.body.price);
      if (req.body.description !== undefined)
        updateData.description = req.body.description;
      if (req.body.countInStock !== undefined)
        updateData.countInStock = parseInt(req.body.countInStock);

      // Handle image uploads
      const files = req.files?.images || req.files?.image || [];
      const imageURLs = Array.isArray(files)
        ? files.map((file) => getFileURL(req, file))
        : [];

      if (imageURLs.length > 0) {
        const existingImages = Array.isArray(existingProduct.image)
          ? existingProduct.image
          : [];

        if (req.body.replaceImages === "true") {
          // Remove old Images from Cloudinary when replacing
          await Promise.all(
            (existingProduct.image || []).map((url) =>
              deleteCloudinaryImage(url),
            ),
          );
          updateData.image = imageURLs; // Replace existing images with new ones
        } else {
          updateData.image = [...existingImages, ...imageURLs]; // Add new images to existing images
        }
      }

      // update the product in the database
      const updatedProduct = await ProductModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true },
      ).populate("category");

      return res.status(200).json({
        success: true,
        message: req.t("productUpdatedSuccessfully"),
        data: updatedProduct,
      });
    } catch (err) {
      handleRouteError(err, res);
    }
  },
);

export default router;
