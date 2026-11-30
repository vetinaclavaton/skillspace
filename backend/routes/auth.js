
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();

// CREATE LOGIN TOKEN
function createToken(user) {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
}

// REGISTER
router.post("/register", async (req, res) => {
    const { email, password, full_name } = req.body;

    if (!email || !password || !full_name) {
        return res.status(400).json({
            message: "All fields are required."
        });
    }

    if (typeof email !== "string" ||
        typeof password !== "string" ||
        typeof full_name !== "string") {
        return res.status(400).json({
            message: "Invalid registration details."
        });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = full_name.trim();

    if (!cleanName) {
        return res.status(400).json({
            message: "Full name is required."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    let connection;

    try {
        // CHECK IF EMAIL ALREADY EXISTS
        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        connection = await db.getConnection();

        await connection.beginTransaction();

        // CREATE USER
        const [result] = await connection.execute(
            `INSERT INTO users (email, password_hash, role)
             VALUES (?, ?, 'user')`,
            [cleanEmail, hashedPassword]
        );

        const userId = result.insertId;

        // CREATE USER PROFILE
        await connection.execute(
            `INSERT INTO profiles (user_id, full_name, email)
             VALUES (?, ?, ?)`,
            [userId, cleanName, cleanEmail]
        );

        await connection.commit();

        // USER INFORMATION
        const user = {
            id: userId,
            full_name: cleanName,
            email: cleanEmail,
            role: "user"
        };

        // GENERATE TOKEN
        const token = createToken(user);

        // SEND RESPONSE
        return res.status(201).json({
            message: "Account created successfully.",
            token,
            user
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Registration failed."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});


// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        if (typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                message: "Invalid login details."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // FIND USER AND PROFILE
        const [users] = await db.execute(
            `SELECT
                users.id,
                users.email,
                users.password_hash,
                users.role,
                profiles.full_name
             FROM users
             LEFT JOIN profiles
                ON profiles.user_id = users.id
             WHERE users.email = ?`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const account = users[0];

        // VERIFY PASSWORD
        const validPassword = await bcrypt.compare(
            password,
            account.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // USER INFORMATION
        const user = {
            id: account.id,
            full_name: account.full_name || "",
            email: account.email,
            role: account.role
        };

        // GENERATE TOKEN
        const token = createToken(user);

        return res.status(200).json({
            message: "Login successful.",
            token,
            user
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed."
        });
    }
});

module.exports = router;
