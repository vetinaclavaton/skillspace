const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

const uploadPath = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, callback) => callback(null, uploadPath),
    filename: (req, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        callback(
            null,
            `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`
        );
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const allowed = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!allowed.includes(file.mimetype)) {
            return callback(
                new Error("Only JPG, PNG, WEBP, and GIF images are allowed.")
            );
        }

        callback(null, true);
    }
});

// ==========================================
// PROFILE: GET MY PROFILE
// ==========================================
router.get("/profile/me", verifyToken, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT
                id,
                user_id,
                full_name,
                bio,
                educational_background,
                skills,
                experience,
                profile_image,
                email,
                phone
             FROM profiles
             WHERE user_id = ?
             LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Profile not found."
            });
        }

        return res.status(200).json({
            profile: rows[0]
        });
    } catch (error) {
        console.error("Load profile error:", error);

        return res.status(500).json({
            message: "Failed to load your profile."
        });
    }
});

// ==========================================
// PROFILE: UPDATE MY PROFILE
// ==========================================
router.put("/profile/me", verifyToken, async (req, res) => {
    try {
        const {
            full_name,
            bio,
            educational_background,
            skills,
            experience,
            profile_image,
            phone
        } = req.body;

        if (typeof full_name !== "string" || !full_name.trim()) {
            return res.status(400).json({
                message: "Full name is required."
            });
        }

        const cleanName = full_name.trim();

        if (cleanName.length > 150) {
            return res.status(400).json({
                message: "Full name must not exceed 150 characters."
            });
        }

        const values = [
            cleanName,
            bio || null,
            educational_background || null,
            skills || null,
            experience || null,
            profile_image || null,
            phone || null
        ];

        // Check whether this user already has a profile.
        const [existing] = await db.execute(
            "SELECT id FROM profiles WHERE user_id = ? LIMIT 1",
            [req.user.id]
        );

        if (existing.length > 0) {
            await db.execute(
                `UPDATE profiles
                 SET
                    full_name = ?,
                    bio = ?,
                    educational_background = ?,
                    skills = ?,
                    experience = ?,
                    profile_image = ?,
                    phone = ?
                 WHERE user_id = ?`,
                [...values, req.user.id]
            );
        } else {
            // Create a profile if one does not exist yet.
            const [account] = await db.execute(
                "SELECT email FROM users WHERE id = ? LIMIT 1",
                [req.user.id]
            );

            if (account.length === 0) {
                return res.status(404).json({
                    message: "User account not found."
                });
            }

            await db.execute(
                `INSERT INTO profiles
                    (user_id, full_name, bio, educational_background,
                     skills, experience, profile_image, email, phone)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.user.id,
                    cleanName,
                    bio || null,
                    educational_background || null,
                    skills || null,
                    experience || null,
                    profile_image || null,
                    account[0].email,
                    phone || null
                ]
            );
        }

        // Get the updated profile from the database.
        const [updatedRows] = await db.execute(
            `SELECT
                id,
                user_id,
                full_name,
                bio,
                educational_background,
                skills,
                experience,
                profile_image,
                email,
                phone
             FROM profiles
             WHERE user_id = ?
             LIMIT 1`,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Profile updated successfully.",
            profile: updatedRows[0]
        });
    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            message: "Failed to update your profile."
        });
    }
});

// ==========================================
// GET MY PROJECTS
// ==========================================
router.get("/projects", verifyToken, async (req, res) => {
    try {
        const [projects] = await db.execute(
            `SELECT * FROM projects
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        return res.json({ projects });
    } catch (error) {
        console.error("Load projects:", error);

        return res.status(500).json({
            message: "Failed to load projects."
        });
    }
});

// ==========================================
// SAVE PROJECT
// ==========================================
router.post("/projects", verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            required_skills,
            budget,
            deadline
        } = req.body;

        if (!title?.trim() || !description?.trim()) {
            return res.status(400).json({
                message: "Project title and description are required."
            });
        }

        const amount =
            budget === "" || budget === null || budget === undefined
                ? null
                : Number(budget);

        if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
            return res.status(400).json({
                message: "Invalid project budget."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO projects
                (user_id, title, description, category,
                 required_skills, budget, deadline)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                title.trim(),
                description.trim(),
                category || null,
                required_skills || null,
                amount,
                deadline || null
            ]
        );

        const [rows] = await db.execute(
            "SELECT * FROM projects WHERE id = ? AND user_id = ?",
            [result.insertId, req.user.id]
        );

        return res.status(201).json({
            message: "Project saved successfully.",
            project: rows[0]
        });
    } catch (error) {
        console.error("Save project:", error);

        return res.status(500).json({
            message: "Failed to save project."
        });
    }
});

// ==========================================
// GET MY SERVICES
// ==========================================
router.get("/services", verifyToken, async (req, res) => {
    try {
        const [services] = await db.execute(
            `SELECT * FROM services
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        );

        return res.json({ services });
    } catch (error) {
        console.error("Load services:", error);

        return res.status(500).json({
            message: "Failed to load services."
        });
    }
});

// ==========================================
// SAVE SERVICE
// ==========================================
router.post(
    "/services",
    verifyToken,
    (req, res, next) => {
        upload.single("image")(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    message: error.message || "Image upload failed."
                });
            }

            next();
        });
    },
    async (req, res) => {
        try {
            const {
                title,
                description,
                category,
                skills_required,
                service_rate,
                image_url
            } = req.body;

            if (!title?.trim()) {
                return res.status(400).json({
                    message: "Service title is required."
                });
            }

            const rate = Number(service_rate);

            if (
                service_rate === undefined ||
                service_rate === "" ||
                !Number.isFinite(rate) ||
                rate < 0
            ) {
                return res.status(400).json({
                    message: "Enter a valid service rate."
                });
            }

            const savedImage = req.file
                ? `/uploads/${req.file.filename}`
                : (image_url?.trim() || null);

            const [result] = await db.execute(
                `INSERT INTO services
                    (user_id, title, description, category,
                     skills_required, service_rate, image_url)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    req.user.id,
                    title.trim(),
                    description || null,
                    category || null,
                    skills_required || null,
                    rate,
                    savedImage
                ]
            );

            const [rows] = await db.execute(
                "SELECT * FROM services WHERE id = ? AND user_id = ?",
                [result.insertId, req.user.id]
            );

            return res.status(201).json({
                message: "Service saved successfully.",
                service: rows[0]
            });
        } catch (error) {
            console.error("Save service:", error);

            return res.status(500).json({
                message: "Failed to save service."
            });
        }
    }
);

module.exports = router;