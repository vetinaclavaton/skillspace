
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

const authRoutes = require("./routes/auth");
const marketplaceRoutes = require("./routes/marketplace");
const profileRoutes = require("./routes/profile");

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.CLIENT_URL
].filter(Boolean);

// CREATE UPLOADS DIRECTORY
const uploadsDirectory = path.join(
    __dirname,
    "uploads"
);

if (!fs.existsSync(uploadsDirectory)) {
    fs.mkdirSync(uploadsDirectory, {
        recursive: true
    });
}

// CORS
app.use(
    cors({
        origin: (origin, callback) => {
            if (
                !origin ||
                allowedOrigins.includes(origin)
            ) {
                return callback(null, true);
            }

            return callback(
                new Error("Not allowed by CORS: " + origin)
            );
        }
    })
);

// MIDDLEWARE
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// MAKE UPLOADED IMAGES ACCESSIBLE
app.use(
    "/uploads",
    express.static(uploadsDirectory)
);

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api", marketplaceRoutes);

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        message: "SkillSpace API is running."
    });
});

// NOT FOUND
app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found."
    });
});

// GLOBAL ERROR HANDLER
app.use((error, req, res, next) => {
    console.error("SERVER ERROR:", error);

    res.status(500).json({
        message: "Something went wrong on the server."
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
});
