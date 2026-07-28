import { body, validationResult } from "express-validator";

const registerValidation = [
  body("email")
    .isEmail()
    .withMessage((value, { req }) => {
      return req.t("invalidEmail");
    })
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage((value, { req }) => {
      return req.t("passwordTooShort");
    }),
  body("role").optional().isIn(["user", "admin"]),
  body("userName")
    .notEmpty()
    .withMessage((value, { req }) => {
      return req.t("usernameRequired");
    })
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => {
      return req.t("usernameInvalid");
    }),
  body("city")
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => {
      return req.t("cityInvalid");
    }),
  body("postalCode")
    .isLength({ min: 5, max: 20 })
    .withMessage((value, { req }) => {
      return req.t("postalCodeInvalid");
    }),
  body("addressLine1")
    .notEmpty()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => {
      return req.t("addressLine1Invalid");
    }),
  body("addressLine2").optional(),
  body("phoneNumber")
    .notEmpty()
    .withMessage((value, { req }) => {
      return req.t("phoneNumberRequired");
    })
    .matches(/^\+?[1-9]\d{10,14}$/)
    .isLength({ min: 10, max: 15 })
    .withMessage((value, { req }) => {
      return req.t("phoneNumberInvalid");
    }),
];

const loginValidation = [
  body("email")
    .isEmail()
    .withMessage((value, { req }) => {
      return req.t("enterValidEmail");
    })
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage((value, { req }) => {
      return req.t("passwordMinLength");
    }),
];

const updateValidation = [
  body("email")
    .optional()
    .isEmail()
    .withMessage((value, { req }) => {
      return req.t("invalidEmail");
    })
    .normalizeEmail(),
  body("password")
    .optional()
    .isLength({ min: 6 })
    .withMessage((value, { req }) => {
      return req.t("passwordTooShort");
    }),
  body("role").optional().isIn(["user", "admin"]),
  body("userName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => {
      return req.t("usernameRequired");
    })
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => {
      return req.t("usernameInvalid");
    }),
  body("city")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage((value, { req }) => {
      return req.t("cityInvalid");
    }),
  body("postalCode")
    .optional()
    .trim()
    .isLength({ min: 5, max: 20 })
    .withMessage((value, { req }) => {
      return req.t("postalCodeInvalid");
    }),
  body("addressLine1")
    .optional()
    .trim()
    .notEmpty()
    .isLength({ max: 200 })
    .withMessage((value, { req }) => {
      return req.t("addressLine1Invalid");
    }),
  body("addressLine2").optional().trim(),
  body("phoneNumber")
    .optional()
    .trim()
    .notEmpty()
    .withMessage((value, { req }) => {
      return req.t("phoneNumberRequired");
    })
    .matches(/^\+?[1-9]\d{10,14}$/)
    .isLength({ min: 10, max: 15 })
    .withMessage((value, { req }) => {
      return req.t("phoneNumberInvalid");
    }),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export {
  registerValidation,
  loginValidation,
  updateValidation,
  handleValidationErrors,
};
