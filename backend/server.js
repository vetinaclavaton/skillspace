
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

// IMPORT AUTH ROUTES
const authRoutes = require("./routes/auth");

// MIDDLEWARE
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json());

// AUTHENTICATION ROUTES
app.use("/api/auth", authRoutes);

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
});
