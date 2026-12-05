const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const authRoutes = require("./routes/auth.routes");

const categoryRoutes = require ('./routes/categoryRoutes')
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use("/api/v1/auth", authRoutes);

// Welcome Routes
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the MarketLink API!",
  });
});

//Health Check route
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MarketLink backend is running!",
  });
});

  // CATEGORY ROUTE
   app.use('/api/categories',categoryRoutes);
    // PRODUCTS ROUTE
   const productRoutes = require('./routes/productRoutes');
app.use('/api/products', productRoutes);
  // STORE INVENTORY ROUTES
const inventoryRoutes = require('./routes/inventoryRoutes');
app.use('/api/inventory', inventoryRoutes);
  // SEARCH ROUTE
const searchRoutes = require('./routes/searchRoutes');
app.use('/api/search', searchRoutes);
module.exports = app;
