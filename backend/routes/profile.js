
const express = require("express");
const db = require("../config/db");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// GET LOGGED-IN USER PROFILE
router.get("/me", verifyToken, async (req, res) => {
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
                phone,
                created_at
             FROM profiles
             WHERE user_id = ?`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Profile not found."
            });
        }

        return res.status(200).json({
            message: "Profile loaded successfully.",
            profile: rows[0]
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            message: "Unable to load profile."
        });
    }
});


// UPDATE LOGGED-IN USER PROFILE
router.put("/me", verifyToken, async (req, res) => {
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

        if (
            typeof full_name !== "string" ||
            !full_name.trim()
        ) {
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

        // Check if profile already exists
        const [existing] = await db.execute(
            "SELECT id FROM profiles WHERE user_id = ?",
            [req.user.id]
        );

        if (existing.length > 0) {
            await db.execute(
                `UPDATE profiles
                 SET full_name = ?,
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
            await db.execute(
                `INSERT INTO profiles
                 (
                    user_id,
                    full_name,
                    bio,
                    educational_background,
                    skills,
                    experience,
                    profile_image,
                    phone
                 )
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [req.user.id, ...values]
            );
        }

        // Keep the users email unchanged.
        const [updated] = await db.execute(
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
                phone,
                created_at
             FROM profiles
             WHERE user_id = ?`,
            [req.user.id]
        );

        return res.status(200).json({
            message: "Profile updated successfully.",
            profile: updated[0]
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            message: "Unable to update profile."
        });
    }
});

module.exports = router;
