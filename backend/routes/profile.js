
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const db = require("../config/db");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

const uploadsDirectory = path.join(
    __dirname,
    "..",
    "uploads"
);

if (!fs.existsSync(uploadsDirectory)) {
    fs.mkdirSync(uploadsDirectory, {
        recursive: true
    });
}

// ACCEPT JPG, JPEG, AND PNG
const allowedMimeTypes = [
    "image/jpeg",
    "image/png"
];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        const filename =
            `profile-${req.user.id}-${Date.now()}${extension}`;

        cb(null, filename);
    }
});

const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    cb(
        new Error("Only JPG, JPEG, and PNG images are allowed."),
        false
    );
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// GET USER PROFILE
router.get("/me", verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                p.id,
                p.user_id,
                p.full_name,
                p.bio,
                p.educational_background,
                p.skills,
                p.experience,
                p.profile_image,
                p.phone,
                u.email
            FROM profiles p
            INNER JOIN users u ON p.user_id = u.id
            WHERE p.user_id = ?
            LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Profile not found."
            });
        }

        return res.json({
            profile: rows[0]
        });
    } catch (error) {
        console.error("GET PROFILE ERROR:", error);

        return res.status(500).json({
            message: "Failed to load profile."
        });
    }
});

// UPDATE PROFILE INFORMATION
router.put("/me", verifyToken, async (req, res) => {
    try {
        const {
            full_name,
            bio,
            educational_background,
            skills,
            experience,
            phone
        } = req.body;

        if (!full_name || !String(full_name).trim()) {
            return res.status(400).json({
                message: "Full name is required."
            });
        }

        await db.query(
            `UPDATE profiles
            SET
                full_name = ?,
                bio = ?,
                educational_background = ?,
                skills = ?,
                experience = ?,
                phone = ?
            WHERE user_id = ?`,
            [
                String(full_name).trim(),
                bio || null,
                educational_background || null,
                skills || null,
                experience || null,
                phone || null,
                req.user.id
            ]
        );

        const [rows] = await db.query(
            `SELECT
                p.id,
                p.user_id,
                p.full_name,
                p.bio,
                p.educational_background,
                p.skills,
                p.experience,
                p.profile_image,
                p.phone,
                u.email
            FROM profiles p
            INNER JOIN users u ON p.user_id = u.id
            WHERE p.user_id = ?
            LIMIT 1`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Profile not found."
            });
        }

        return res.json({
            message: "Profile updated successfully.",
            profile: rows[0]
        });
    } catch (error) {
        console.error("UPDATE PROFILE ERROR:", error);

        return res.status(500).json({
            message: "Failed to update profile."
        });
    }
});

// UPLOAD PROFILE PHOTO
router.post(
    "/me/photo",
    verifyToken,
    (req, res, next) => {
        upload.single("image")(req, res, (error) => {
            if (error) {
                const message =
                    error.code === "LIMIT_FILE_SIZE"
                        ? "Image size must not exceed 5 MB."
                        : error.message;

                return res.status(400).json({
                    message
                });
            }

            next();
        });
    },
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select a JPG or PNG image."
                });
            }

            const imagePath = `/uploads/${req.file.filename}`;

            const [result] = await db.query(
                `UPDATE profiles
                SET profile_image = ?
                WHERE user_id = ?`,
                [
                    imagePath,
                    req.user.id
                ]
            );

            if (result.affectedRows === 0) {
                if (fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }

                return res.status(404).json({
                    message: "User profile not found."
                });
            }

            const [rows] = await db.query(
                `SELECT
                    p.id,
                    p.user_id,
                    p.full_name,
                    p.profile_image,
                    u.email
                FROM profiles p
                INNER JOIN users u ON p.user_id = u.id
                WHERE p.user_id = ?
                LIMIT 1`,
                [req.user.id]
            );

            return res.json({
                message: "Profile picture uploaded successfully.",
                profile: rows[0]
            });
        } catch (error) {
            console.error("PROFILE PHOTO UPLOAD ERROR:", error);

            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(500).json({
                message: "Failed to upload profile picture."
            });
        }
    }
);

module.exports = router;
