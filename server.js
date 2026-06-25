const express = require("express");
const cors    = require("cors");
const path    = require("path");
require("dotenv").config();

const connectDB = require("./config/db");

const productRoutes    = require("./routes/productRoutes");
const categoryRoutes   = require("./routes/categoryRoutes");
const userRoutes       = require("./routes/userRoutes");
const cartRoutes       = require("./routes/cartRoutes");
const orderRoutes      = require("./routes/orderRoutes");
const contactRoutes    = require("./routes/contactRoutes");
const newsletterRoutes = require("./routes/newsletterRoutes");

connectDB();

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, "public")));

// Root — serve login page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

// API Routes
app.use("/api/products",   productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/users",      userRoutes);
app.use("/api/cart",       cartRoutes);
app.use("/api/orders",     orderRoutes);
app.use("/api/contact",    contactRoutes);
app.use("/api/newsletter", newsletterRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🌐 Open: http://localhost:${PORT}/login.html`);
});
