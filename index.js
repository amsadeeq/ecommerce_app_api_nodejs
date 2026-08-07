import express from "express"; // Import the Express framework to create the server and handle routing
import mongoose from "mongoose"; // Import Mongoose for MongoDB connection and schema management
import cors from "cors"; // Import the CORS middleware to handle Cross-Origin Resource Sharing
import morgan from "morgan"; // Import morgan for logging HTTP requests
import dotenv from "dotenv"; // Import dotenv to load environment variables from a .env file
dotenv.config(); // Load environment variables from the .env file into process.env

// use Cloudflare DNS to avoid SRV lookup issues in some networks
import { promises as dns } from "node:dns";
dns.setServers(["1.1.1.1", "1.0.0.1"]); // Set Cloudflare DNS servers to avoid SRV lookup issues in some networks

import i18next from "i18next";
import middleware from "i18next-http-middleware";
import backend from "i18next-fs-backend";
import authRouter from "./routes/auth.route.js";
import productRouter from "./routes/product.route.js";
import oderRouter from "./routes/order.route.js";

const app = express();
const port = process.env.PORT || 3000;
const api = process.env.API || "/api/v1";

import categoryRoutes from "./routes/category.route.js";
import path from "path";
import { fileURLToPath } from "url";
import { authMiddleware } from "./middleware/auth.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize i18next for internationalization and localization
i18next
  .use(backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "en",
    backend: {
      loadPath: path.join(__dirname, "locales", "locales", "{{lng}}.json"),
    }, // Load translation files from the locales directory
  });

app.use(middleware.handle(i18next)); // Use i18next middleware to handle language detection and translation
app.use(express.json()); // Parse JSON request bodies
app.use(morgan("tiny")); // Use morgan middleware for logging HTTP requests in a concise format

//validation for cloudinary
const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
  process.env;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    "Fatal: Cloudinary Credentials is missing and is not configured",
  );
  console.error("Please set one of the following environment variables:");
  console.error("CLOUDINARY_CLOUD_NAME");
  console.error("CLOUDINARY_API_KEY");
  console.error("CLOUDINARY_API_SECRET");
  process.exit(1);
}

// Enable CORS for specific origins and methods
app.use(
  // Configure CORS options
  cors({
    origin: ["http://localhost:3000", "http://localhost:8000"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept-Language"],
    credentials: true,
  }),
);

app.use(authMiddleware);
app.use("/public/uploads", express.static("public/uploads"));
// Health check endpoint to verify that the server is running
app.get(`${api}/health`, (req, res) => {
  res.send(req.t("categoryNameValidation"));
});

app.use(`${api}/categories`, categoryRoutes); // Use the category routes for the /categories endpoint
app.use(`${api}/auth`, authRouter); // Use the auth routes for the /auth endpoint
app.use(`${api}/products`, productRouter); // Use the product routes for the /products endpoint
app.use(`${api}/orders`, oderRouter); // Use the order routes for the /orders endpoint

// Connect to MongoDB using Mongoose
mongoose
  .connect(process.env.CONNECT_STRING)
  .then(() => {
    console.log("Connected to MongoDB successfully ^_^");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

// Start the Express server and listen on the specified port
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
