
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

// Import routes
const authRoutes = require("./routes/auth");
const marketplaceRoutes = require("./routes/marketplace");
const profileRoutes = require("./routes/profile");
const adminRoutes = require("./routes/admin");

// Allowed frontend origins
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.CLIENT_URL
].filter(Boolean);

// Upload directory
const uploadsDirectory = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDirectory)) {
    fs.mkdirSync(uploadsDirectory, { recursive: true });
}

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Not allowed by CORS: " + origin)
        );
    }
}));

// Middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// Static uploaded files
app.use("/uploads", express.static(uploadsDirectory));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", marketplaceRoutes);

// Health check
app.get("/api/health", (_req, res) => {
    res.json({
        message: "SkillSpace API is running."
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found."
    });
});

// Error handler
app.use((error, req, res, next) => {
    console.error("SERVER ERROR:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        message: "Something went wrong on the server."
    });
});

// Local development server
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log(
            "Allowed frontend origins:",
            allowedOrigins
        );
    });
}

// Export Express app for Vercel
module.exports = app;
