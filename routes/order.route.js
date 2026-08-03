import express from "express";
import { OrderModel } from "../models/order.model.js";
import { handleRouteError } from "../helpers/error-handling.js";
import {
  adminOnly,
  userAndAdmin,
  userOnly,
} from "../middleware/roles.middleware.js";
import mongoose from "mongoose";
import { ProductModel } from "../models/product.model.js";
import { orderStatus } from "../constants/order.constants.js";

const router = express.Router();

// Create a new order
router.post("/", userAndAdmin, async (req, res) => {
  try {
    const { orderItems } = req.body;
    const { auth: currentUser } = req;

    //validate order items
    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: req.t("orderItemsRequired"),
      });
    }
    for (const item of orderItems) {
      // validate each item has product and quantity
      if (!item.product || !item.quantity) {
        return res.status(400).json({
          success: false,
          message: req.t("productAndQuantityRequired"),
        });
      }
      // validate if product is a valid mongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(item.product)) {
        return res.status(400).json({
          success: false,
          message: req.t("invalidProductId"),
          invalId: item.product,
        });
      }
      // validate if quantity is a positive integer
      // (typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity <0)
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: req.t("quantityMustAtLeast1"),
          invalidQuantity: item.quantity,
        });
      }
    }

    // verify if products IDs exist in the database or not
    const productIds = orderItems.map((item) => item.product);
    // Fetch products from the database based on the provided product IDs
    const products = await ProductModel.find({ _id: { $in: productIds } });
    // Check if all requested products exist in the database
    if (products.length !== productIds.length) {
      return res.status(404).json({
        success: false,
        message: req.t("productNotFound"),
      });
    }

    // Check if the requested quantity exceeds the available stock for each product
    const orderItemsWithPrice = [];
    // Loop through each order item and check stock availability
    for (const item of orderItems) {
      // Find the product by ID
      const product = products.find((p) => p._id.toString() === item.product);

      // Check if the requested quantity exceeds the available stock
      if (product.countInStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: req.t("insufficientStock"),
          productName: product.title,
          availableStock: product.countInStock,
          requestedQuantity: item.quantity,
        });
      }

      orderItemsWithPrice.push({
        product: item.product,
        quantity: item.quantity,
        price: product.price, // for security we take the price from the database, not from the request body
      });
    }

    // Calculate the total price of the order
    const totalPrice = orderItemsWithPrice.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);

    // Create a new order document
    const newOrder = new OrderModel({
      oderItems: orderItemsWithPrice,
      user: currentUser.id,
      totalPrice: totalPrice,
    });

    //
    const savedOrder = await newOrder.save(); // Save the order to the database

    // Decrease the stock count for each product based on the ordered quantity
    // This ensures that the stock count is updated after the order is created
    for (const item of orderItemsWithPrice) {
      await ProductModel.findByIdAndUpdate(item.product, {
        $inc: { countInStock: -item.quantity }, // Decrease the stock count by the ordered quantity
      });
    }

    // Populate the order items with product details and user details
    // This allows the response to include relevant information about the products and user associated with the order
    const populatedOrder = await OrderModel.findById(savedOrder._id)
      .populate(
        "oderItems.product",
        "title price image countInStock rating views",
      ) // Populate product details in order items
      .populate(
        "user",
        "email phoneNumber country city  postalCode addressLine1 addressLine2 ",
      ); // Populate user details

    return res.status(201).json({
      success: true,
      message: req.t("orderCreatedSuccessfully"),
      data: populatedOrder,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// Get all orders
router.get("/", userAndAdmin, async (req, res) => {
  try {
    const { auth: currentUser } = req;
    const isAdmin = currentUser.role === "admin";

    // Pagination parameters from query string
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Search param
    const search = req.query.search || ""; // Search by product title
    const status = req.query.status || ""; // Search by order status

    const filter = {}; // Initialize an empty filter object
    if (!isAdmin) {
      // If the user is not an admin, filter orders by the current user's ID
      filter.user = currentUser.id;
    }

    if (search) {
      // Create a filter for searching orders by status (case-insensitive)
      filter.$or = [
        {
          status: { $regex: search, $options: "i" }, // Case-insensitive search for status
        },
      ];
    }

    // Count the total number of orders matching the filter
    const totalOrders = await OrderModel.countDocuments(filter);
    // Calculate the total number of pages based on the total orders and limit
    const totalPages = Math.ceil(totalOrders / limit);

    // Determine if there are next and previous pages based on the current page
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Fetch orders from the database based on the filter, pagination, and sorting
    const orderList = await OrderModel.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      message: req.t("ordersFetchedSuccessfully"),
      data: orderList,
      pagination: {
        totalOrders,
        totalPages,
        page,
        limit,
        hasNextPage,
        hasPrevPage,
      },
      filter: {
        search,
      },
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// Get Order by ID
router.get("/:id", userAndAdmin, async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id)
      .populate(
        "oderItems.product",
        "title price image countInStock rating views",
      ) // Populate product details in order items
      .populate(
        "user",
        "email phoneNumber country city  postalCode addressLine1 addressLine2 ",
      ); // Populate user details

    if (!order) {
      return res.status(404).json({
        success: false,
        message: req.t("orderNotFound"),
      });
    }

    const { auth: currentUser } = req;
    const isAdmin = currentUser.role === "admin";
    if (
      currentUser.role !== "admin" &&
      currentUser.id.toString() !== order.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: req.t("accessDeniedOwnOrdersOnly"),
      });
    }
    return res.status(200).json({
      success: true,
      message: req.t("orderFetchedSuccessfully"),
      data: order,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// Delete an order by ID by admin only
router.delete("/:id", adminOnly, async (req, res) => {
  try {
    const order = await OrderModel.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: req.t("orderNotFound"),
      });
    }
    return res.status(200).json({
      success: true,
      message: req.t("orderDeletedSuccessfully"),
      data: order,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// router to Update order status by ID by admin only
router.patch("/:id/change-status", adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({
        success: false,
        message: req.t("statusRequired"),
      });
    }
    const validStatus = orderStatus.includes(status);
    if (!validStatus) {
      return res.status(400).json({
        success: false,
        message: req.t("invalidStatus"),
      });
    }

    // Find the order by ID and update its status
    const updatedOrder = await OrderModel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: req.t("orderNotFound"),
      });
    }
    return res.status(200).json({
      success: true,
      message: req.t("orderStatusUpdatedSuccessfully"),
      data: updatedOrder,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

// router to cancel an order by ID by user or admin
router.patch("/:id/cancel-order", userOnly, async (req, res) => {
  try {
    // Get the current authenticated user from the request
    const { auth: currentUser } = req;
    // Get the order ID from the request parameters
    const orderId = req.params.id;
    // Find the order by ID
    const order = await OrderModel.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: req.t("orderNotFound"),
        data: null,
      });
    }

    // Check if the current user is the owner of the order
    if (order.user.toString() !== currentUser.id.toString()) {
      return res.status(403).json({
        success: false,
        message: req.t("accessDeniedOwnOrdersOnly"),
        data: null,
      });
    }

    // Check if the order is already cancelled only pending or processing orders can be cancelled
    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: req.t("orderAlreadyCancelled"),
        data: order,
      });
    }
    if (order.status === "shipped" || order.status === "delivered") {
      return res.status(400).json({
        success: false,
        message: req.t("orderCannotBeCancelled"),
        data: order,
      });
    }
    // Update the order status to 'cancelled'
    const updatedOrder = await OrderModel.findByIdAndUpdate(
      orderId,
      { status: "cancelled" },
      { new: true },
    );

    // restore product stock count for each order item
    for (const item of order.oderItems) {
      await ProductModel.findByIdAndUpdate(item.product, {
        $inc: { countInStock: item.quantity }, // Increase the stock count by the ordered quantity
      });
    }

    return res.status(200).json({
      success: true,
      message: req.t("orderCancelledSuccessfully"),
      data: updatedOrder,
    });
  } catch (err) {
    handleRouteError(err, res);
  }
});

export default router;
