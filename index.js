const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
// use Cloudflare DNS to avoid SRV lookup issues in some networks
const dns = require("node:dns").promises;
dns.setServers(["1.1.1.1", "1.0.0.1"]);

const i18next = require("i18next");
const backend = require("i18next-fs-backend");
const middleware = require("i18next-http-middleware");

const app = express();
const port = process.env.PORT || 3000;
const api = process.env.API || "/api/v1";

const categoryRoutes = require("./routes/category.route");

i18next
  .use(backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "en",
    backend: {
      loadPath: "locales/{{lng}}.json",
    },
  });

app.use(middleware.handle(i18next));
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:8000"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept-Language"],
    credentials: true,
  }),
);

app.get(`${api}/health`, (req, res) => {
  res.send(req.t("categoryNameValidation"));
});

app.use(`${api}/categories`, categoryRoutes);

mongoose
  .connect(process.env.CONNECT_STRING)
  .then(() => {
    console.log("Connected to MongoDB successfully ^_^");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
