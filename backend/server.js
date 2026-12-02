
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();

const authRoutes = require("./routes/auth");
const marketplaceRoutes = require("./routes/marketplace");

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error("Not allowed by CORS: " + origin));
    }
}));

app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

app.use("/api/auth", authRoutes);
app.use("/api", marketplaceRoutes);

app.get("/api/health", (req, res) => {
    res.json({ message: "SkillSpace API is running" });
});

app.use((error, req, res, next) => {
    console.error("Server error:", error);
    res.status(500).json({
        message: "Something went wrong on the server."
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
});
