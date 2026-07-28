import express from "express";
import User from "../models/user.model.js";
import {
  handleValidationErrors,
  loginValidation,
  registerValidation,
  updateValidation,
} from "../validators/auth.validator.js";
import { generateToken } from "../helpers/jwt.js";
import { handleRouteError } from "../helpers/error-handling.js";

// Create a new router instance
const router = express.Router();

// User registration route
router.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      // Create a new user instance and save it to the database
      const user = new User(req.body);
      const { email } = req.body;
      const existingUserByEmail = await User.findOne({ email });
      if (existingUserByEmail) {
        return res.status(400).json({
          success: false,
          message: req.t("emailAlreadyExists"),
        });
      }
      // Save the user to the database, which will trigger the pre-save hook to hash the password
      await user.save();

      // Generate an authentication token for the user
      const token = generateToken(user); // Generate an authentication token for the user

      res.status(201).json({
        success: true,
        message: req.t("userRegisteredSuccessfully"),
        data: user.toJSON(), // Return the user data without the password
        token: token, // Return the generated authentication token
      });
    } catch (err) {
      handleRouteError(err, res); // Handle any errors that occur during registration
    }
  },
);

// User login route
router.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      // Extract email and password from the request body
      const { email, password } = req.body;
      // Find the user in the database by email
      const userData = await User.findOne({ email });

      // If the user is not found, return a 404 response with an appropriate message
      if (!userData) {
        return res.status(404).json({
          success: false,
          message: req.t("userNotFound"),
        });
      }
      // Compare the provided password with the hashed password stored in the database
      const isPasswordValid = await userData.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: req.t("incorrectPassword"),
        });
      }
      const token = generateToken(userData);
      res.status(200).json({
        success: true,
        message: req.t("loginSuccessful"),
        data: userData.toJSON(), // Return the user data without the password
        token: token,
      });
    } catch (err) {
      handleRouteError(err, res); // Handle any errors that occur during login
    }
  },
);

// Get profile data
router.get("/profile", async (req, res) => {
  try {
    // Find the user in the database by ID
    const user = await User.findById(req.auth.id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: req.t("userNotFound"),
      });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

router.put(
  "/profile",
  updateValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const userId = req.auth.id;
      const updateBody = req.body;

      const user = await User.findById(userId);

      if (updateBody.email) {
        const existingUserByEmail = await User.findOne({
          email: updateBody.email,
          _id: { $ne: userId },
        });
        if (existingUserByEmail) {
          return res.status(400).json({
            success: false,
            message: req.t("emailAlreadyExists"),
          });
        }
      }

      if (!user) {
        return res.status(404).json({
          success: false,
          message: req.t("userNotFound"),
        });
      }

      //
      Object.keys(updateBody).forEach((key) => {
        user[key] = updateBody[key];
      });

      await user.save();

      res.status(200).json({
        success: true,
        message: req.t("profileUpdatedSuccessfully"),
        data: user,
      });
    } catch (err) {
      handleRouteError(err, res);
    }
  },
);

// export the router to be used in other parts of the application
export default router;
