
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// IMPORT ROUTES
const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profile");

// MIDDLEWARE
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error("Not allowed by CORS: " + origin)
        );
    }
}));

app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);

// HEALTH CHECK
app.get("/api/health", (req, res) => {
    res.json({
        message: "SkillSpace API is running"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
});
