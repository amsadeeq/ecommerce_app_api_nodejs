import { body, validationResult } from "express-validator";

const createProductValidation = [
  body("title")
    .notEmpty()
    .withMessage(
      (value, { req }) => req.t("titleRequired") || "Product title is required",
    )
    .isLength({ min: 2, max: 100 })
    .trim(),
  body("category")
    .notEmpty()
    .withMessage(
      (value, { req }) =>
        req.t("categoryRequired") || "Product category is required",
    )
    .isMongoId()
    .withMessage(
      (value, { req }) => req.t("invalidCategoryId") || "Invalid category ID",
    ),
  body("price")
    .notEmpty()
    .withMessage(
      (value, { req }) => req.t("priceRequired") || "Product price is required",
    )
    .isFloat({ min: 0 })
    .withMessage(
      (value, { req }) =>
        req.t("pricePossitive") || "Price must be positive number",
    )
    .trim(),
  body("description")
    .notEmpty()
    .withMessage(
      (value, { req }) =>
        req.t("descriptionRequired") || "Product description is required",
    )
    .isLength({ min: 5, max: 1000 })
    .withMessage(
      (value, { req }) =>
        req.t("descriptionLength") ||
        "Description must be between 5 and 1000 characters",
    )
    .trim(),
  body("countInStock")
    .notEmpty()
    .withMessage(
      (value, { req }) =>
        req.t("countInStockRequired") || "Product countInStock is required",
    )
    .isInt({ min: 0, max: 99999 })
    .withMessage(
      (value, { req }) =>
        req.t("stockCountRange") || "Stock count must be between 0 and 99999",
    ),
  body("rating.count")
    .optional()
    .isInt({ min: 0 })
    .withMessage(
      (value, { req }) =>
        req.t("ratingCountRange") || "Rating count must be positive integer",
    ),
];

const updateProductValidation = [
  body("title").optional().isLength({ min: 2, max: 100 }).trim(),
  body("category")
    .optional()
    .isMongoId()
    .withMessage(
      (value, { req }) => req.t("invalidCategoryId") || "Invalid category ID",
    ),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage(
      (value, { req }) =>
        req.t("pricePossitive") || "Price must be positive number",
    )
    .trim(),
  body("description")
    .optional()
    .isLength({ min: 5, max: 1000 })
    .withMessage(
      (value, { req }) =>
        req.t("descriptionLength") ||
        "Description must be between 5 and 1000 characters",
    )
    .trim(),
  body("countInStock")
    .optional()
    .isInt({ min: 0, max: 99999 })
    .withMessage(
      (value, { req }) =>
        req.t("stockCountRange") || "Stock count must be between 0 and 99999",
    ),
  body("rating.count")
    .optional()
    .isInt({ min: 0 })
    .withMessage(
      (value, { req }) =>
        req.t("ratingCountRange") || "Rating count must be positive integer",
    ),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

export {
  createProductValidation,
  updateProductValidation,
  handleValidationErrors,
};
