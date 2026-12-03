require("dotenv").config();
require("express-async-errors");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");

const config = require("./config");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

// Initialize the app
const app = express();

const corsOptions = {
  origin(origin, callback) {
    if (
      !origin ||
      origin === "https://m19logistics.com" ||
      origin === "https://www.m19logistics.com" ||
      origin === "https://dev.m19logistics.com" ||
      origin === "http://localhost:5173" ||
      /^https:\/\/([a-z0-9-]+\.)?m19logistics\.com$/.test(origin)
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
// limit the size of the request body to 10mb

// Add CORS middlewareaa
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Handle JSON parsing errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format. Please check your request body.",
    });
  }
  next(err);
});

app.use(cookieParser());

if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api", routes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to development M19 Logistics API",
    version: "1.0.0",
    documentation: "/api/health",
  });
});

app.use(errorHandler);

module.exports = app;
