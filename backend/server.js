require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const resumeRoutes = require("./routes/resume");
const contactRoutes = require("./routes/contact");

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === "production";

connectDB();

app.use(helmet({ contentSecurityPolicy: false }));

// In production the frontend is served from the same origin — no CORS needed.
// In development allow the Vite dev server.
if (!isProd) {
  app.use(
    cors({
      origin: ["http://localhost:5173", "http://localhost:3000"],
      methods: ["GET", "POST", "PUT", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
}

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// API routes
app.use("/auth", authRoutes);
app.use("/resume", resumeRoutes);
app.use("/contact", contactRoutes);

// Serve React frontend (production build)
const frontendDist = path.join(__dirname, "../frontend/dist");
app.use(express.static(frontendDist));

// React Router — send index.html for any non-API path
app.get("*", (req, res) => {
  res.sendFile(path.join(frontendDist, "index.html"));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
