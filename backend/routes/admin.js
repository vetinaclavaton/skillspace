const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../config/db");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(verifyToken, verifyAdmin);

const validReportStatuses = ["pending", "reviewed", "resolved", "dismissed"];

router.get("/overview", async (_req, res) => {
    try {
        const [[users]] = await db.execute(
            "SELECT COUNT(*) AS total FROM users WHERE role='user'"
        );
        const [[services]] = await db.execute(
            "SELECT COUNT(*) AS total FROM services WHERE status='active'"
        );
        const [[projects]] = await db.execute(
            "SELECT COUNT(*) AS total FROM projects WHERE status='open'"
        );
        const [[reports]] = await db.execute(
            "SELECT COUNT(*) AS total FROM reports WHERE status='pending'"
        );

        const [recentUsers] = await db.execute(
            `SELECT u.id,u.email,u.role,u.created_at,p.full_name
             FROM users u LEFT JOIN profiles p ON p.user_id=u.id
             ORDER BY u.created_at DESC LIMIT 5`
        );

        const [recentReports] = await db.execute(
            `SELECT r.*, reporter.email AS reporter_email,
                    target.email AS reported_email
             FROM reports r
             LEFT JOIN users reporter ON reporter.id=r.reporter_id
             LEFT JOIN users target ON target.id=r.reported_user_id
             ORDER BY r.created_at DESC LIMIT 5`
        );

        res.json({
            stats: {
                users: Number(users.total),
                services: Number(services.total),
                projects: Number(projects.total),
                reports: Number(reports.total)
            },
            recentUsers,
            recentReports
        });
    } catch (error) {
        console.error("Admin overview:", error);
        res.status(500).json({ message: "Unable to load admin overview." });
    }
});

// USERS
router.get("/users", async (req, res) => {
    try {
        const search = `%${String(req.query.search || "").trim()}%`;
        const [users] = await db.execute(
            `SELECT u.id,u.email,u.role,u.is_active,u.created_at,
                    p.full_name,p.profile_image
             FROM users u
             LEFT JOIN profiles p ON p.user_id=u.id
             WHERE u.email LIKE ? OR p.full_name LIKE ?
             ORDER BY u.created_at DESC`,
            [search, search]
        );
        res.json({ users });
    } catch (error) {
        console.error("Admin users:", error);
        res.status(500).json({ message: "Unable to load users." });
    }
});

router.patch("/users/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { full_name, email, is_active } = req.body;

        const [target] = await db.execute(
            "SELECT id,role FROM users WHERE id=?",
            [id]
        );

        if (!target.length) {
            return res.status(404).json({ message: "User not found." });
        }
        if (target[0].role === "admin" && Number(req.user.id) !== id) {
            return res.status(403).json({ message: "Admin accounts cannot be edited here." });
        }

        if (email !== undefined) {
            const cleanEmail = String(email).trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                return res.status(400).json({ message: "Enter a valid email." });
            }
            const [duplicate] = await db.execute(
                "SELECT id FROM users WHERE email=? AND id<>?",
                [cleanEmail, id]
            );
            if (duplicate.length) {
                return res.status(409).json({ message: "Email is already in use." });
            }
            await db.execute("UPDATE users SET email=? WHERE id=?", [cleanEmail, id]);
            await db.execute("UPDATE profiles SET email=? WHERE user_id=?", [cleanEmail, id]);
        }

        if (full_name !== undefined) {
            const cleanName = String(full_name).trim();
            if (!cleanName) {
                return res.status(400).json({ message: "Full name cannot be empty." });
            }
            await db.execute(
                "UPDATE profiles SET full_name=? WHERE user_id=?",
                [cleanName, id]
            );
        }

        if (is_active !== undefined) {
            if (id === Number(req.user.id) && !is_active) {
                return res.status(400).json({ message: "You cannot deactivate your own account." });
            }
            await db.execute(
                "UPDATE users SET is_active=? WHERE id=?",
                [is_active ? 1 : 0, id]
            );
        }

        res.json({ message: "User updated successfully." });
    } catch (error) {
        console.error("Update admin user:", error);
        res.status(500).json({ message: "Unable to update user." });
    }
});

// SERVICES
router.get("/services", async (req, res) => {
    try {
        const search = `%${String(req.query.search || "").trim()}%`;
        const [services] = await db.execute(
            `SELECT s.*,p.full_name AS provider_name,u.email AS provider_email
             FROM services s
             LEFT JOIN profiles p ON p.user_id=s.user_id
             LEFT JOIN users u ON u.id=s.user_id
             WHERE s.title LIKE ? OR p.full_name LIKE ? OR u.email LIKE ?
             ORDER BY s.created_at DESC`,
            [search, search, search]
        );
        res.json({ services });
    } catch (error) {
        console.error("Admin services:", error);
        res.status(500).json({ message: "Unable to load services." });
    }
});

router.patch("/services/:id/status", async (req, res) => {
    try {
        const { status } = req.body;
        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({ message: "Invalid service status." });
        }
        const [result] = await db.execute(
            "UPDATE services SET status=? WHERE id=?",
            [status, req.params.id]
        );
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Service not found." });
        }
        res.json({ message: "Service status updated." });
    } catch (error) {
        console.error("Admin service status:", error);
        res.status(500).json({ message: "Unable to update service." });
    }
});

router.delete("/services/:id", async (req, res) => {
    try {
        const [active] = await db.execute(
            `SELECT id FROM service_requests
             WHERE service_id=? AND status IN ('pending','accepted','in_progress')
             LIMIT 1`,
            [req.params.id]
        );
        if (active.length) {
            return res.status(409).json({
                message: "This service has active requests. Deactivate it instead."
            });
        }
        const [result] = await db.execute(
            "UPDATE services SET status='inactive' WHERE id=?",
            [req.params.id]
        );
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Service not found." });
        }
        res.json({ message: "Service removed from public listings." });
    } catch (error) {
        console.error("Admin delete service:", error);
        res.status(500).json({ message: "Unable to remove service." });
    }
});

// PROJECTS
router.get("/projects", async (req, res) => {
    try {
        const search = `%${String(req.query.search || "").trim()}%`;
        const [projects] = await db.execute(
            `SELECT p.*,pr.full_name AS owner_name,u.email AS owner_email
             FROM projects p
             LEFT JOIN profiles pr ON pr.user_id=p.user_id
             LEFT JOIN users u ON u.id=p.user_id
             WHERE p.title LIKE ? OR pr.full_name LIKE ? OR u.email LIKE ?
             ORDER BY p.created_at DESC`,
            [search, search, search]
        );
        res.json({ projects });
    } catch (error) {
        console.error("Admin projects:", error);
        res.status(500).json({ message: "Unable to load projects." });
    }
});

router.patch("/projects/:id/status", async (req, res) => {
    try {
        const { status } = req.body;
        if (!["open", "cancelled", "completed"].includes(status)) {
            return res.status(400).json({ message: "Invalid project status." });
        }
        const [result] = await db.execute(
            "UPDATE projects SET status=? WHERE id=?",
            [status, req.params.id]
        );
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Project not found." });
        }
        res.json({ message: "Project status updated." });
    } catch (error) {
        console.error("Admin project status:", error);
        res.status(500).json({ message: "Unable to update project." });
    }
});

// REPORTS
router.get("/reports", async (_req, res) => {
    try {
        const [reports] = await db.execute(
            `SELECT r.*,
                    reporter.email AS reporter_email,
                    target.email AS reported_email,
                    rp.full_name AS reporter_name,
                    tp.full_name AS reported_name
             FROM reports r
             LEFT JOIN users reporter ON reporter.id=r.reporter_id
             LEFT JOIN users target ON target.id=r.reported_user_id
             LEFT JOIN profiles rp ON rp.user_id=r.reporter_id
             LEFT JOIN profiles tp ON tp.user_id=r.reported_user_id
             ORDER BY r.created_at DESC`
        );
        res.json({ reports });
    } catch (error) {
        console.error("Admin reports:", error);
        res.status(500).json({ message: "Unable to load reports." });
    }
});

router.patch("/reports/:id/status", async (req, res) => {
    try {
        const { status } = req.body;
        if (!validReportStatuses.includes(status)) {
            return res.status(400).json({ message: "Invalid report status." });
        }
        const [result] = await db.execute(
            "UPDATE reports SET status=? WHERE id=?",
            [status, req.params.id]
        );
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Report not found." });
        }
        res.json({ message: "Report status updated." });
    } catch (error) {
        console.error("Admin report status:", error);
        res.status(500).json({ message: "Unable to update report." });
    }
});

// REVIEWS
router.get("/reviews", async (_req, res) => {
    try {
        const [reviews] = await db.execute(
            `SELECT r.*, reviewer.email AS reviewer_email,
                    target.email AS reviewed_email,
                    reviewer_profile.full_name AS reviewer_name,
                    target_profile.full_name AS reviewed_name
             FROM reviews r
             LEFT JOIN users reviewer ON reviewer.id=r.reviewer_id
             LEFT JOIN users target ON target.id=r.reviewed_user_id
             LEFT JOIN profiles reviewer_profile ON reviewer_profile.user_id=r.reviewer_id
             LEFT JOIN profiles target_profile ON target_profile.user_id=r.reviewed_user_id
             ORDER BY r.created_at DESC`
        );
        res.json({ reviews });
    } catch (error) {
        console.error("Admin reviews:", error);
        res.status(500).json({ message: "Unable to load reviews." });
    }
});

router.delete("/reviews/:id", async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM reviews WHERE id=?",
            [req.params.id]
        );
        if (!result.affectedRows) {
            return res.status(404).json({ message: "Review not found." });
        }
        res.json({ message: "Review deleted." });
    } catch (error) {
        console.error("Admin delete review:", error);
        res.status(500).json({ message: "Unable to delete review." });
    }
});

// PLATFORM SETTINGS
router.get("/settings", async (_req, res) => {
    try {
        const [rows] = await db.execute(
            "SELECT setting_key,setting_value FROM platform_settings"
        );
        const settings = Object.fromEntries(
            rows.map((row) => [row.setting_key, row.setting_value])
        );
        res.json({ settings });
    } catch (error) {
        console.error("Admin settings:", error);
        res.status(500).json({ message: "Unable to load settings." });
    }
});

router.put("/settings", async (req, res) => {
    try {
        const { website_name, support_email } = req.body;
        if (!String(website_name || "").trim()) {
            return res.status(400).json({ message: "Website name is required." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(support_email || ""))) {
            return res.status(400).json({ message: "Enter a valid support email." });
        }

        await db.execute(
            `INSERT INTO platform_settings (setting_key,setting_value)
             VALUES ('website_name',?)
             ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)`,
            [String(website_name).trim()]
        );
        await db.execute(
            `INSERT INTO platform_settings (setting_key,setting_value)
             VALUES ('support_email',?)
             ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)`,
            [String(support_email).trim()]
        );
        res.json({ message: "Platform settings saved." });
    } catch (error) {
        console.error("Save settings:", error);
        res.status(500).json({ message: "Unable to save settings." });
    }
});

// ADMIN ACCOUNT
router.get("/account", async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT u.id,u.email,u.role,p.full_name
             FROM users u LEFT JOIN profiles p ON p.user_id=u.id
             WHERE u.id=? AND u.role='admin'`,
            [req.user.id]
        );
        if (!rows.length) {
            return res.status(404).json({ message: "Admin account not found." });
        }
        res.json({ account: rows[0] });
    } catch (error) {
        console.error("Admin account:", error);
        res.status(500).json({ message: "Unable to load admin account." });
    }
});

router.put("/account", async (req, res) => {
    try {
        const { full_name, email } = req.body;
        const name = String(full_name || "").trim();
        const cleanEmail = String(email || "").trim().toLowerCase();

        if (!name) {
            return res.status(400).json({ message: "Name is required." });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({ message: "Enter a valid email." });
        }

        const [duplicate] = await db.execute(
            "SELECT id FROM users WHERE email=? AND id<>?",
            [cleanEmail, req.user.id]
        );
        if (duplicate.length) {
            return res.status(409).json({ message: "Email is already in use." });
        }

        await db.execute(
            "UPDATE users SET email=? WHERE id=? AND role='admin'",
            [cleanEmail, req.user.id]
        );
        await db.execute(
            "UPDATE profiles SET full_name=?,email=? WHERE user_id=?",
            [name, cleanEmail, req.user.id]
        );

        res.json({
            message: "Admin account updated.",
            user: { id: req.user.id, email: cleanEmail, full_name: name, role: "admin" }
        });
    } catch (error) {
        console.error("Update admin account:", error);
        res.status(500).json({ message: "Unable to update admin account." });
    }
});

router.put("/account/password", async (req, res) => {
    try {
        const { current_password, new_password } = req.body;
        if (!current_password || !new_password || String(new_password).length < 8) {
            return res.status(400).json({
                message: "Enter your current password and a new password with at least 8 characters."
            });
        }

        const [rows] = await db.execute(
            "SELECT password_hash FROM users WHERE id=? AND role='admin'",
            [req.user.id]
        );
        if (!rows.length) {
            return res.status(404).json({ message: "Admin account not found." });
        }

        const valid = await bcrypt.compare(current_password, rows[0].password_hash);
        if (!valid) {
            return res.status(400).json({ message: "Current password is incorrect." });
        }

        const hash = await bcrypt.hash(new_password, 12);
        await db.execute(
            "UPDATE users SET password_hash=? WHERE id=?",
            [hash, req.user.id]
        );
        res.json({ message: "Password changed successfully. Please sign in again." });
    } catch (error) {
        console.error("Change admin password:", error);
        res.status(500).json({ message: "Unable to change password." });
    }
});

module.exports = router;
