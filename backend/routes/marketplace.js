const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();
const uploadPath = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadPath),
    filename: (_req, file, callback) => {
        const ext = path.extname(file.originalname).toLowerCase();
        callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        callback(
            allowed.includes(file.mimetype)
                ? null
                : new Error("Only JPG, PNG, WEBP, and GIF images are allowed."),
            allowed.includes(file.mimetype)
        );
    }
});

function imageUpload(req, res, next) {
    upload.single("image")(req, res, (error) =>
        error
            ? res.status(400).json({ message: error.message || "Image upload failed." })
            : next()
    );
}

function removeImage(url) {
    if (!url || !url.startsWith("/uploads/")) return;

    const target = path.join(uploadPath, path.basename(url));

    fs.unlink(target, (error) => {
        if (error && error.code !== "ENOENT") console.error(error);
    });
}

const peso = (value) =>
    value === "" || value === undefined || value === null
        ? null
        : Number(value);

// ---------------- PROJECT POSTS ----------------

router.get("/projects", verifyToken, async (req, res) => {
    try {
        const [projects] = await db.execute(
            `SELECT p.*,
             (SELECT COUNT(*) FROM project_applications pa
              WHERE pa.project_id=p.id) AS application_count
             FROM projects p
             WHERE p.user_id=?
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );

        res.json({ projects });
    } catch (error) {
        console.error("GET my projects", error);
        res.status(500).json({ message: "Failed to load your projects." });
    }
});

router.get("/explore/projects", verifyToken, async (req, res) => {
    try {
        const [projects] = await db.execute(
            `SELECT p.*, pr.full_name AS creator_name,
             pr.profile_image AS creator_image,
             (SELECT COUNT(*) FROM project_applications pa
              WHERE pa.project_id=p.id) AS application_count
             FROM projects p
             LEFT JOIN profiles pr ON pr.user_id=p.user_id
             WHERE p.user_id<>? AND p.status='open'
             ORDER BY p.created_at DESC`,
            [req.user.id]
        );

        res.json({ projects });
    } catch (error) {
        console.error("Explore projects", error);
        res.status(500).json({ message: "Failed to load projects." });
    }
});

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

        const amount = peso(budget);

        if (!title?.trim() || !description?.trim()) {
            return res.status(400).json({
                message: "Project title and description are required."
            });
        }

        if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
            return res.status(400).json({
                message: "Enter a valid project budget."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO projects
             (user_id,title,description,category,required_skills,budget,deadline,status)
             VALUES (?,?,?,?,?,?,?,'open')`,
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
            "SELECT * FROM projects WHERE id=?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Project posted successfully.",
            project: rows[0]
        });
    } catch (error) {
        console.error("POST project", error);
        res.status(500).json({ message: "Failed to post project." });
    }
});

router.put("/projects/:id", verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            required_skills,
            budget,
            deadline
        } = req.body;

        const amount = peso(budget);

        if (!title?.trim() || !description?.trim()) {
            return res.status(400).json({
                message: "Project title and description are required."
            });
        }

        if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
            return res.status(400).json({
                message: "Enter a valid project budget."
            });
        }

        const [result] = await db.execute(
            `UPDATE projects
             SET title=?,description=?,category=?,required_skills=?,
                 budget=?,deadline=?
             WHERE id=? AND user_id=? AND status='open'`,
            [
                title.trim(),
                description.trim(),
                category || null,
                required_skills || null,
                amount,
                deadline || null,
                req.params.id,
                req.user.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Project not found, or it is no longer open for editing."
            });
        }

        const [rows] = await db.execute(
            "SELECT * FROM projects WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: "Project updated successfully.",
            project: rows[0]
        });
    } catch (error) {
        console.error("PUT project", error);
        res.status(500).json({ message: "Failed to update project." });
    }
});

router.put("/projects/:id/status", verifyToken, async (req, res) => {
    try {
        const { status } = req.body;

        if (status === "completed") {
            return res.status(403).json({
                message: "A project can only be completed after the provider submits the work and you approve it."
            });
        }
        if (status !== "cancelled") {
            return res.status(400).json({ message: "Only cancellation is available through this action." });
        }

        const [result] = await db.execute(
            `UPDATE projects
             SET status=?
             WHERE id=? AND user_id=? AND status='in_progress'`,
            [status, req.params.id, req.user.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: "Active project not found." });
        }

        const [rows] = await db.execute(
            "SELECT * FROM projects WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: status === "completed"
                ? "Project marked as completed."
                : "Project cancelled.",
            project: rows[0]
        });
    } catch (error) {
        console.error("Project status", error);
        res.status(500).json({
            message: "Unable to update project status."
        });
    }
});

router.delete("/projects/:id", verifyToken, async (req, res) => {
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [owned] = await connection.execute(
            "SELECT id FROM projects WHERE id=? AND user_id=? FOR UPDATE",
            [req.params.id, req.user.id]
        );

        if (!owned.length) {
            await connection.rollback();
            return res.status(404).json({ message: "Project not found." });
        }

        await connection.execute(
            `DELETE FROM reviews
             WHERE project_application_id IN (
                 SELECT id FROM project_applications WHERE project_id=?
             )`,
            [req.params.id]
        );

        await connection.execute(
            "DELETE FROM project_applications WHERE project_id=?",
            [req.params.id]
        );

        await connection.execute(
            "DELETE FROM projects WHERE id=? AND user_id=?",
            [req.params.id, req.user.id]
        );

        await connection.commit();

        res.json({ message: "Project deleted successfully." });
    } catch (error) {
        if (connection) await connection.rollback();

        console.error("DELETE project", error);

        res.status(500).json({
            message: "Unable to delete project. It may have related records."
        });
    } finally {
        if (connection) connection.release();
    }
});

// Students apply to open projects. Owners cannot apply to their own posts.

router.post("/projects/:id/applications", verifyToken, async (req, res) => {
    try {
        const { proposal = "", proposed_rate = null } = req.body;
        const rate = peso(proposed_rate);

        const [projectRows] = await db.execute(
            "SELECT id,user_id,status FROM projects WHERE id=?",
            [req.params.id]
        );

        if (!projectRows.length || projectRows[0].status !== "open") {
            return res.status(404).json({
                message: "This project is no longer available."
            });
        }

        if (Number(projectRows[0].user_id) === Number(req.user.id)) {
            return res.status(400).json({
                message: "You cannot apply to your own project."
            });
        }

        if (rate !== null && (!Number.isFinite(rate) || rate < 0)) {
            return res.status(400).json({
                message: "Enter a valid proposed rate."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM project_applications
             WHERE project_id=? AND applicant_id=? AND status<>'withdrawn'`,
            [req.params.id, req.user.id]
        );

        if (existing.length) {
            return res.status(409).json({
                message: "You have already applied to this project."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO project_applications
             (project_id,applicant_id,proposal,proposed_rate,status)
             VALUES (?,?,?,?,'pending')`,
            [req.params.id, req.user.id, proposal || null, rate]
        );

        const [rows] = await db.execute(
            "SELECT * FROM project_applications WHERE id=?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Application submitted successfully.",
            application: rows[0]
        });
    } catch (error) {
        console.error("Apply project", error);
        res.status(500).json({
            message: "Unable to submit your application."
        });
    }
});

router.get("/applications/mine", verifyToken, async (req, res) => {
    try {
        const [applications] = await db.execute(
            `SELECT pa.*, p.title AS project_title,
             p.description AS project_description,
             p.budget AS project_budget,
             p.status AS project_status,
             p.user_id AS project_owner_id,
             pr.full_name AS owner_name
             FROM project_applications pa
             JOIN projects p ON p.id=pa.project_id
             LEFT JOIN profiles pr ON pr.user_id=p.user_id
             WHERE pa.applicant_id=?
             ORDER BY pa.created_at DESC`,
            [req.user.id]
        );

        res.json({ applications });
    } catch (error) {
        console.error("My applications", error);
        res.status(500).json({
            message: "Unable to load your applications."
        });
    }
});

router.get("/applications/received", verifyToken, async (req, res) => {
    try {
        const [applications] = await db.execute(
            `SELECT pa.*,p.title AS project_title,
             p.status AS project_status,
             pr.full_name AS applicant_name,
             pr.profile_image AS applicant_image,
             pr.skills AS applicant_skills
             FROM project_applications pa
             JOIN projects p ON p.id=pa.project_id
             LEFT JOIN profiles pr ON pr.user_id=pa.applicant_id
             WHERE p.user_id=?
             ORDER BY pa.created_at DESC`,
            [req.user.id]
        );

        res.json({ applications });
    } catch (error) {
        console.error("Received applications", error);
        res.status(500).json({
            message: "Unable to load applications for your projects."
        });
    }
});

router.put("/applications/:id/status", verifyToken, async (req, res) => {
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
        return res.status(400).json({
            message: "Status must be accepted or rejected."
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `SELECT pa.id,pa.project_id,pa.status,p.user_id,
             p.status AS project_status
             FROM project_applications pa
             JOIN projects p ON p.id=pa.project_id
             WHERE pa.id=? FOR UPDATE`,
            [req.params.id]
        );

        if (
            !rows.length ||
            Number(rows[0].user_id) !== Number(req.user.id)
        ) {
            await connection.rollback();
            return res.status(404).json({
                message: "Application not found."
            });
        }

        const app = rows[0];

        if (app.status !== "pending") {
            await connection.rollback();
            return res.status(409).json({
                message: "This application has already been processed."
            });
        }

        if (status === "accepted") {
            if (app.project_status !== "open") {
                await connection.rollback();
                return res.status(409).json({
                    message: "This project has already been assigned."
                });
            }

            await connection.execute(
                `UPDATE project_applications
                 SET status='rejected'
                 WHERE project_id=? AND id<>? AND status='pending'`,
                [app.project_id, req.params.id]
            );

            await connection.execute(
                "UPDATE project_applications SET status='accepted' WHERE id=?",
                [req.params.id]
            );

            await connection.execute(
                `UPDATE projects SET status='in_progress'
                 WHERE id=? AND user_id=? AND status='open'`,
                [app.project_id, req.user.id]
            );
        } else {
            await connection.execute(
                "UPDATE project_applications SET status='rejected' WHERE id=?",
                [req.params.id]
            );
        }

        await connection.commit();

        const [updated] = await db.execute(
            "SELECT * FROM project_applications WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: status === "accepted"
                ? "Applicant accepted. Other pending applications were declined."
                : "Application rejected.",
            application: updated[0]
        });
    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Application status", error);

        res.status(500).json({
            message: "Unable to update application."
        });
    } finally {
        if (connection) connection.release();
    }
});

// ---------------- SERVICES ----------------

router.get("/services", verifyToken, async (req, res) => {
    try {
        const [services] = await db.execute(
            `SELECT s.*,
             COALESCE(ROUND(AVG(r.rating),1),0) AS average_rating,
             COUNT(DISTINCT r.id) AS review_count,
             COUNT(DISTINCT CASE
                 WHEN sr.status IN ('accepted','in_progress') THEN sr.id
             END) AS active_requests,
             COUNT(DISTINCT CASE
                 WHEN sr.status='completed' THEN sr.id
             END) AS completed_requests
             FROM services s
             LEFT JOIN reviews r
                ON r.reviewed_user_id=s.user_id
                AND r.service_request_id IS NOT NULL
             LEFT JOIN service_requests sr ON sr.service_id=s.id
             WHERE s.user_id=?
             GROUP BY s.id
             ORDER BY s.created_at DESC`,
            [req.user.id]
        );

        res.json({ services });
    } catch (error) {
        console.error("GET services", error);
        res.status(500).json({ message: "Failed to load services." });
    }
});

router.post("/services", verifyToken, imageUpload, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            skills_required,
            service_rate,
            image_url
        } = req.body;

        const rate = Number(service_rate);

        if (!title?.trim()) {
            return res.status(400).json({
                message: "Service title is required."
            });
        }

        if (
            service_rate === "" ||
            !Number.isFinite(rate) ||
            rate < 0
        ) {
            return res.status(400).json({
                message: "Enter a valid service rate."
            });
        }

        const image = req.file
            ? `/uploads/${req.file.filename}`
            : (image_url?.trim() || null);

        const [result] = await db.execute(
            `INSERT INTO services
             (user_id,title,description,category,skills_required,
              service_rate,image_url,status)
             VALUES (?,?,?,?,?,?,?,'active')`,
            [
                req.user.id,
                title.trim(),
                description || null,
                category || null,
                skills_required || null,
                rate,
                image
            ]
        );

        const [rows] = await db.execute(
            "SELECT * FROM services WHERE id=?",
            [result.insertId]
        );

        res.status(201).json({
            message: "Service published successfully.",
            service: rows[0]
        });
    } catch (error) {
        console.error("POST service", error);
        res.status(500).json({ message: "Failed to save service." });
    }
});

router.put("/services/:id", verifyToken, imageUpload, async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            skills_required,
            service_rate,
            image_url,
            status
        } = req.body;

        const rate = Number(service_rate);

        if (!title?.trim()) {
            return res.status(400).json({
                message: "Service title is required."
            });
        }

        if (
            service_rate === "" ||
            !Number.isFinite(rate) ||
            rate < 0
        ) {
            return res.status(400).json({
                message: "Enter a valid service rate."
            });
        }

        if (status && !["active", "inactive"].includes(status)) {
            return res.status(400).json({
                message: "Invalid service status."
            });
        }

        const [old] = await db.execute(
            "SELECT image_url FROM services WHERE id=? AND user_id=?",
            [req.params.id, req.user.id]
        );

        if (!old.length) {
            return res.status(404).json({
                message: "Service not found."
            });
        }

        const image = req.file
            ? `/uploads/${req.file.filename}`
            : (image_url?.trim() || old[0].image_url || null);

        await db.execute(
            `UPDATE services
             SET title=?,description=?,category=?,skills_required=?,
                 service_rate=?,image_url=?,status=COALESCE(?,status)
             WHERE id=? AND user_id=?`,
            [
                title.trim(),
                description || null,
                category || null,
                skills_required || null,
                rate,
                image,
                status || null,
                req.params.id,
                req.user.id
            ]
        );

        if (req.file && old[0].image_url !== image) {
            removeImage(old[0].image_url);
        }

        const [rows] = await db.execute(
            "SELECT * FROM services WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: "Service updated successfully.",
            service: rows[0]
        });
    } catch (error) {
        console.error("PUT service", error);
        res.status(500).json({ message: "Failed to update service." });
    }
});

router.delete("/services/:id", verifyToken, async (req, res) => {
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [rows] = await connection.execute(
            `SELECT image_url FROM services
             WHERE id=? AND user_id=? FOR UPDATE`,
            [req.params.id, req.user.id]
        );

        if (!rows.length) {
            await connection.rollback();
            return res.status(404).json({ message: "Service not found." });
        }

        const [active] = await connection.execute(
            `SELECT id FROM service_requests
             WHERE service_id=?
             AND status IN ('pending','accepted','in_progress')
             LIMIT 1`,
            [req.params.id]
        );

        if (active.length) {
            await connection.rollback();
            return res.status(409).json({
                message: "This service has active requests. Complete or reject them before deleting it."
            });
        }

        await connection.execute(
            `DELETE FROM reviews
             WHERE service_request_id IN (
                 SELECT id FROM service_requests WHERE service_id=?
             )`,
            [req.params.id]
        );

        await connection.execute(
            "DELETE FROM service_requests WHERE service_id=?",
            [req.params.id]
        );

        await connection.execute(
            "DELETE FROM services WHERE id=? AND user_id=?",
            [req.params.id, req.user.id]
        );

        await connection.commit();

        removeImage(rows[0].image_url);

        res.json({ message: "Service deleted successfully." });
    } catch (error) {
        if (connection) await connection.rollback();

        console.error("DELETE service", error);

        res.status(500).json({
            message: "Failed to delete service."
        });
    } finally {
        if (connection) connection.release();
    }
});

router.patch("/services/:id/status", verifyToken, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                message: "Choose active or inactive."
            });
        }

        const [result] = await db.execute(
            "UPDATE services SET status=? WHERE id=? AND user_id=?",
            [status, req.params.id, req.user.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({
                message: "Service not found."
            });
        }

        const [rows] = await db.execute(
            "SELECT * FROM services WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: status === "active"
                ? "Service is now available."
                : "Service marked unavailable.",
            service: rows[0]
        });
    } catch (error) {
        console.error("Service status", error);
        res.status(500).json({
            message: "Unable to update service availability."
        });
    }
});

router.get("/explore/services", verifyToken, async (req, res) => {
    try {
        const [services] = await db.execute(
            `SELECT s.id,s.user_id,s.title,s.description,s.category,
             s.skills_required,s.service_rate,s.image_url,s.created_at,
             p.full_name AS creator_name,
             p.profile_image AS creator_image,
             COALESCE(ROUND(AVG(r.rating),1),0) AS average_rating,
             COUNT(DISTINCT r.id) AS review_count
             FROM services s
             LEFT JOIN profiles p ON p.user_id=s.user_id
             LEFT JOIN reviews r
                ON r.reviewed_user_id=s.user_id
                AND r.service_request_id IS NOT NULL
             WHERE s.status='active' AND s.user_id<>?
             GROUP BY s.id,p.full_name,p.profile_image
             ORDER BY s.created_at DESC`,
            [req.user.id]
        );

        res.json({ services });
    } catch (error) {
        console.error("Explore services", error);
        res.status(500).json({
            message: "Failed to load Explore services."
        });
    }
});

router.get("/explore/freelancers", verifyToken, async (req, res) => {
    try {
        const [freelancers] = await db.execute(
            `SELECT p.user_id,p.full_name,p.bio,p.skills,p.profile_image,
             COUNT(DISTINCT s.id) AS service_count,
             COALESCE(ROUND(AVG(r.rating),1),0) AS average_rating,
             COUNT(DISTINCT r.id) AS review_count
             FROM profiles p
             LEFT JOIN services s
                ON s.user_id=p.user_id AND s.status='active'
             LEFT JOIN reviews r ON r.reviewed_user_id=p.user_id
             WHERE p.user_id<>?
             GROUP BY p.user_id,p.full_name,p.bio,p.skills,p.profile_image
             ORDER BY p.full_name`,
            [req.user.id]
        );

        res.json({ freelancers });
    } catch (error) {
        console.error("Explore freelancers", error);
        res.status(500).json({
            message: "Failed to load student profiles."
        });
    }
});

// ---------------- SERVICE REQUESTS ----------------

// CREATE A SERVICE REQUEST
// Supports both the detailed request form and the current Explore modal.
router.post("/service-requests", verifyToken, async (req, res) => {
    try {
        const {
            service_id,
            project_title,
            project_description,
            purpose,
            required_features,
            preferred_style,
            additional_instructions,
            reference_link,
            project_details,
            proposed_budget,
            expected_deadline
        } = req.body;

        const numericServiceId = Number(service_id);
        if (!Number.isInteger(numericServiceId) || numericServiceId <= 0) {
            return res.status(400).json({ message: "Please select a valid service." });
        }
        if (typeof project_title !== "string" || !project_title.trim()) {
            return res.status(400).json({ message: "Project title is required." });
        }
        const finalDescription = typeof project_description === "string" && project_description.trim()
            ? project_description.trim()
            : (typeof project_details === "string" ? project_details.trim() : "");
        if (!finalDescription) {
            return res.status(400).json({ message: "Project description is required." });
        }

        const [services] = await db.execute(
            "SELECT id,user_id,title,status FROM services WHERE id=?",
            [numericServiceId]
        );

        if (!services.length || services[0].status !== "active") {
            return res.status(404).json({
                message: "This service is not available."
            });
        }

        if (Number(services[0].user_id) === Number(req.user.id)) {
            return res.status(400).json({
                message: "You cannot request your own service."
            });
        }

        const finalTitle =
            typeof project_title === "string" && project_title.trim()
                ? project_title.trim()
                : services[0].title;

        const budget = peso(proposed_budget);

        if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
            return res.status(400).json({
                message: "Enter a valid budget."
            });
        }

        if (
            reference_link &&
            !/^https?:\/\//i.test(reference_link.trim())
        ) {
            return res.status(400).json({
                message: "Reference link must start with http:// or https://."
            });
        }

        if (
            expected_deadline &&
            !/^\d{4}-\d{2}-\d{2}$/.test(expected_deadline)
        ) {
            return res.status(400).json({
                message: "Enter a valid expected deadline."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO service_requests (
                service_id,
                client_id,
                provider_id,
                project_title,
                project_description,
                purpose,
                required_features,
                preferred_style,
                additional_instructions,
                reference_link,
                project_details,
                proposed_budget,
                expected_deadline,
                status
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,'pending')`,
            [
                numericServiceId,
                req.user.id,
                services[0].user_id,
                finalTitle,
                finalDescription,
                typeof purpose === "string" && purpose.trim() ? purpose.trim() : null,
                typeof required_features === "string" && required_features.trim()
                    ? required_features.trim()
                    : null,
                typeof preferred_style === "string" && preferred_style.trim()
                    ? preferred_style.trim()
                    : null,
                typeof additional_instructions === "string" && additional_instructions.trim()
                    ? additional_instructions.trim()
                    : null,
                typeof reference_link === "string" && reference_link.trim()
                    ? reference_link.trim()
                    : null,
                typeof project_details === "string" && project_details.trim()
                    ? project_details.trim()
                    : finalDescription,
                budget,
                expected_deadline || null
            ]
        );

        const [rows] = await db.execute(
            "SELECT * FROM service_requests WHERE id=?",
            [result.insertId]
        );

        return res.status(201).json({
            message: "Service request sent successfully.",
            request: rows[0]
        });
    } catch (error) {
        console.error("Create service request database error:", {
            message: error.message,
            code: error.code,
            errno: error.errno,
            sqlMessage: error.sqlMessage
        });
        return res.status(500).json({
            message: "Unable to save the service request. Please check the backend terminal for the database error."
        });
    }
});

// ---------------- PROJECT WORK SUBMISSION / CLIENT REVIEW ----------------
// The accepted applicant submits the deliverable. Only the project owner can
// approve it or request revisions. A project is completed only after approval.
router.post("/applications/:id/submit-work", verifyToken, async (req, res) => {
    try {
        const url = typeof req.body.work_submission_url === "string"
            ? req.body.work_submission_url.trim() : "";
        const note = typeof req.body.work_submission_note === "string"
            ? req.body.work_submission_note.trim() : "";

        if (!/^https?:\/\//i.test(url)) {
            return res.status(400).json({ message: "Please provide a valid work link starting with http:// or https://." });
        }
        if (url.length > 2000 || note.length > 5000) {
            return res.status(400).json({ message: "The link or submission note is too long." });
        }

        const [rows] = await db.execute(
            `SELECT pa.id, pa.status, pa.work_review_status, p.status AS project_status
             FROM project_applications pa
             JOIN projects p ON p.id=pa.project_id
             WHERE pa.id=? AND pa.applicant_id=?`,
            [req.params.id, req.user.id]
        );
        if (!rows.length || rows[0].status !== "accepted") {
            return res.status(404).json({ message: "Accepted project application not found." });
        }
        if (rows[0].project_status === "completed") {
            return res.status(409).json({ message: "This project has already been completed." });
        }
        if (rows[0].work_review_status === "submitted") {
            return res.status(409).json({ message: "Your latest submission is already waiting for the project owner's review." });
        }

        await db.execute(
            `UPDATE project_applications
             SET work_submission_url=?, work_submission_note=?, work_submitted_at=NOW(),
                 work_review_status='submitted', work_revision_feedback=NULL
             WHERE id=? AND applicant_id=? AND status='accepted'`,
            [url, note || null, req.params.id, req.user.id]
        );
        const [updated] = await db.execute(
            "SELECT * FROM project_applications WHERE id=?", [req.params.id]
        );
        res.json({ message: "Your work has been submitted to the project owner for review.", application: updated[0] });
    } catch (error) {
        console.error("Submit project work", error);
        res.status(500).json({ message: "Unable to submit project work." });
    }
});

router.post("/applications/:id/review-work", verifyToken, async (req, res) => {
    let connection;
    try {
        const action = req.body.action;
        const feedback = typeof req.body.feedback === "string" ? req.body.feedback.trim() : "";
        if (!["approve", "request_revision"].includes(action)) {
            return res.status(400).json({ message: "Choose approve or request_revision." });
        }
        if (action === "request_revision" && feedback.length < 5) {
            return res.status(400).json({ message: "Please explain what needs to be revised (at least 5 characters)." });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();
        const [rows] = await connection.execute(
            `SELECT pa.id, pa.project_id, pa.work_review_status, p.user_id AS owner_id
             FROM project_applications pa JOIN projects p ON p.id=pa.project_id
             WHERE pa.id=? FOR UPDATE`, [req.params.id]
        );
        if (!rows.length || Number(rows[0].owner_id) !== Number(req.user.id)) {
            await connection.rollback();
            return res.status(404).json({ message: "Project application not found." });
        }
        if (rows[0].work_review_status !== "submitted") {
            await connection.rollback();
            return res.status(409).json({ message: "There is no submitted work waiting for review." });
        }
        if (action === "approve") {
            await connection.execute(
                `UPDATE project_applications SET work_review_status='approved', work_revision_feedback=NULL WHERE id=?`,
                [req.params.id]
            );
            const [projectUpdate] = await connection.execute(
                `UPDATE projects SET status='completed' WHERE id=? AND user_id=? AND status IN ('in_progress','open')`,
                [rows[0].project_id, req.user.id]
            );
            if (!projectUpdate.affectedRows) {
                throw new Error('Project status could not be updated after approval.');
            }
        } else {
            await connection.execute(
                `UPDATE project_applications SET work_review_status='revision_requested', work_revision_feedback=? WHERE id=?`,
                [feedback, req.params.id]
            );
        }
        await connection.commit();
        const [updated] = await db.execute("SELECT * FROM project_applications WHERE id=?", [req.params.id]);
        res.json({
            message: action === "approve" ? "Work approved. The project is now completed." : "Revision requested. The provider can submit an updated version.",
            application: updated[0]
        });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Review project work", error);
        res.status(500).json({ message: "Unable to review submitted work." });
    } finally {
        if (connection) connection.release();
    }
});

// GET SERVICE REQUESTS FOR CLIENT AND PROVIDER
router.get("/service-requests", verifyToken, async (req, res) => {
    try {
        const [requests] = await db.execute(
            `SELECT sr.*,
             s.title AS service_title,
             s.image_url AS service_image,
             cp.full_name AS client_name,
             pp.full_name AS provider_name
             FROM service_requests sr
             JOIN services s ON s.id=sr.service_id
             LEFT JOIN profiles cp ON cp.user_id=sr.client_id
             LEFT JOIN profiles pp ON pp.user_id=sr.provider_id
             WHERE sr.client_id=? OR sr.provider_id=?
             ORDER BY sr.created_at DESC`,
            [req.user.id, req.user.id]
        );

        res.json({ requests });
    } catch (error) {
        console.error("Get service requests", error);
        res.status(500).json({
            message: "Unable to load service requests."
        });
    }
});

// PROVIDER UPDATES SERVICE REQUEST STATUS
router.put("/service-requests/:id/status", verifyToken, async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = ["accepted", "rejected", "in_progress"];
        if (status === "completed") {
            return res.status(403).json({
                message: "Submit the completed work first. The client must approve it before this request is completed."
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid request status."
            });
        }

        const [rows] = await db.execute(
            `SELECT * FROM service_requests
             WHERE id=? AND provider_id=?`,
            [req.params.id, req.user.id]
        );

        if (!rows.length) {
            return res.status(404).json({
                message: "Request not found."
            });
        }

        const current = rows[0].status;

        const validTransition =
            (current === "pending" &&
                ["accepted", "rejected"].includes(status)) ||
            (current === "accepted" && status === "in_progress");

        if (!validTransition) {
            return res.status(409).json({
                message: "This status change is not allowed for the current request."
            });
        }

        await db.execute(
            `UPDATE service_requests
             SET status=?
             WHERE id=? AND provider_id=?`,
            [status, req.params.id, req.user.id]
        );

        const [updated] = await db.execute(
            "SELECT * FROM service_requests WHERE id=?",
            [req.params.id]
        );

        res.json({
            message: "Request status updated.",
            request: updated[0]
        });
    } catch (error) {
        console.error("Update service request", error);
        res.status(500).json({
            message: "Unable to update request status."
        });
    }
});

// ---------------- SERVICE WORK SUBMISSION / CLIENT REVIEW ----------------
router.post("/service-requests/:id/submit-work", verifyToken, async (req, res) => {
    try {
        const url = typeof req.body.work_submission_url === "string"
            ? req.body.work_submission_url.trim() : "";
        const note = typeof req.body.work_submission_note === "string"
            ? req.body.work_submission_note.trim() : "";
        if (!/^https?:\/\//i.test(url)) {
            return res.status(400).json({ message: "Please provide a valid work link starting with http:// or https://." });
        }
        if (url.length > 2000 || note.length > 5000) {
            return res.status(400).json({ message: "The link or submission note is too long." });
        }
        const [rows] = await db.execute(
            "SELECT id,status,work_review_status FROM service_requests WHERE id=? AND provider_id=?",
            [req.params.id, req.user.id]
        );
        if (!rows.length || rows[0].status !== "in_progress") {
            return res.status(404).json({ message: "An in-progress service request was not found." });
        }
        if (rows[0].work_review_status === "approved") {
            return res.status(409).json({ message: "This work has already been approved." });
        }
        if (rows[0].work_review_status === "submitted") {
            return res.status(409).json({ message: "Your latest submission is already waiting for the client's review." });
        }
        await db.execute(
            `UPDATE service_requests
             SET work_submission_url=?, work_submission_note=?, work_submitted_at=NOW(),
                 work_review_status='submitted', work_revision_feedback=NULL
             WHERE id=? AND provider_id=? AND status='in_progress'`,
            [url, note || null, req.params.id, req.user.id]
        );
        const [updated] = await db.execute("SELECT * FROM service_requests WHERE id=?", [req.params.id]);
        res.json({ message: "Work submitted to the client for review.", request: updated[0] });
    } catch (error) {
        console.error("Submit service work", error);
        res.status(500).json({ message: "Unable to submit service work." });
    }
});

router.post("/service-requests/:id/review-work", verifyToken, async (req, res) => {
    let connection;
    try {
        const action = req.body.action;
        const feedback = typeof req.body.feedback === "string" ? req.body.feedback.trim() : "";

        if (!["approve", "request_revision"].includes(action)) {
            return res.status(400).json({ message: "Choose approve or request_revision." });
        }
        if (action === "request_revision" && feedback.length < 5) {
            return res.status(400).json({ message: "Please explain what needs to be revised (at least 5 characters)." });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();
        const [rows] = await connection.execute(
            `SELECT id,status,work_review_status FROM service_requests
             WHERE id=? AND client_id=? FOR UPDATE`,
            [req.params.id, req.user.id]
        );

        if (!rows.length) {
            await connection.rollback();
            return res.status(404).json({ message: "Service request not found." });
        }
        if (rows[0].status !== "in_progress" || rows[0].work_review_status !== "submitted") {
            await connection.rollback();
            return res.status(409).json({ message: "There is no submitted work waiting for your review." });
        }

        if (action === "approve") {
            await connection.execute(
                `UPDATE service_requests
                 SET work_review_status='approved', status='completed', work_revision_feedback=NULL
                 WHERE id=? AND client_id=? AND work_review_status='submitted'`,
                [req.params.id, req.user.id]
            );
        } else {
            await connection.execute(
                `UPDATE service_requests
                 SET work_review_status='revision_requested', work_revision_feedback=?
                 WHERE id=? AND client_id=? AND work_review_status='submitted'`,
                [feedback, req.params.id, req.user.id]
            );
        }

        await connection.commit();
        const [updated] = await db.execute("SELECT * FROM service_requests WHERE id=?", [req.params.id]);
        res.json({
            message: action === "approve"
                ? "Work approved. The service request is now completed."
                : "Revision requested. The provider can submit an updated version.",
            request: updated[0]
        });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error("Review service work:", {
            message: error.message,
            code: error.code,
            sqlMessage: error.sqlMessage
        });
        res.status(500).json({ message: "Unable to save the work review. Check the database migration and backend terminal." });
    } finally {
        if (connection) connection.release();
    }
});

// ---------------- COMMUNITY REPORTS ----------------
// A signed-in user can report another member. Reports are visible to admins
// through GET /api/admin/reports and can be progressed through pending,
// reviewed, resolved, or dismissed in the Admin dashboard.
router.post("/reports", verifyToken, async (req, res) => {
    try {
        const { reported_user_id, concern_type, description } = req.body;
        const reporterId = Number(req.user.id);
        const reportedId = reported_user_id === null || reported_user_id === undefined || reported_user_id === ""
            ? null
            : Number(reported_user_id);
        const concern = typeof concern_type === "string" ? concern_type.trim() : "";
        const details = typeof description === "string" ? description.trim() : "";

        if (!details) {
            return res.status(400).json({ message: "Please describe the concern before submitting the report." });
        }
        if (details.length < 10) {
            return res.status(400).json({ message: "Please provide at least 10 characters so the admin can understand the concern." });
        }
        if (details.length > 5000) {
            return res.status(400).json({ message: "Report description must not exceed 5,000 characters." });
        }
        if (concern.length > 100) {
            return res.status(400).json({ message: "Please choose a valid report category." });
        }
        if (reportedId !== null && (!Number.isInteger(reportedId) || reportedId <= 0 || reportedId === reporterId)) {
            return res.status(400).json({ message: "You cannot report your own account." });
        }
        if (reportedId !== null) {
            const [target] = await db.execute("SELECT id FROM users WHERE id=? LIMIT 1", [reportedId]);
            if (!target.length) return res.status(404).json({ message: "The reported user could not be found." });
        }

        const [result] = await db.execute(
            `INSERT INTO reports (reporter_id, reported_user_id, concern_type, description, status)
             VALUES (?, ?, ?, ?, 'pending')`,
            [reporterId, reportedId, concern || "Community concern", details]
        );

        const [rows] = await db.execute(
            `SELECT r.*, rp.full_name AS reporter_name, tp.full_name AS reported_name
             FROM reports r
             LEFT JOIN profiles rp ON rp.user_id=r.reporter_id
             LEFT JOIN profiles tp ON tp.user_id=r.reported_user_id
             WHERE r.id=?`,
            [result.insertId]
        );

        return res.status(201).json({
            message: "Report submitted successfully. The SkillSpace admin team can now review it.",
            report: rows[0]
        });
    } catch (error) {
        console.error("Create community report:", error);
        return res.status(500).json({
            message: "Unable to submit your report right now. Please try again."
        });
    }
});

// ---------------- REVIEWS ----------------

router.post("/reviews", verifyToken, async (req, res) => {
    try {
        const {
            service_request_id = null,
            project_application_id = null,
            rating,
            feedback = ""
        } = req.body;

        const score = Number(rating);

        if (!Number.isInteger(score) || score < 1 || score > 5) {
            return res.status(400).json({
                message: "Choose a rating from 1 to 5 stars."
            });
        }

        if (
            Boolean(service_request_id) ===
            Boolean(project_application_id)
        ) {
            return res.status(400).json({
                message: "Review one completed service request or project application."
            });
        }

        let reviewedUserId;

        if (service_request_id) {
            const [rows] = await db.execute(
                `SELECT client_id,provider_id,status
                 FROM service_requests WHERE id=?`,
                [service_request_id]
            );

            if (!rows.length || rows[0].status !== "completed") {
                return res.status(400).json({
                    message: "Only completed service requests can be reviewed."
                });
            }

            const record = rows[0];

            if (Number(record.client_id) === Number(req.user.id)) {
                reviewedUserId = record.provider_id;
            } else if (Number(record.provider_id) === Number(req.user.id)) {
                reviewedUserId = record.client_id;
            } else {
                return res.status(403).json({
                    message: "You are not part of this service request."
                });
            }
        } else {
            const [rows] = await db.execute(
                `SELECT pa.applicant_id,p.user_id,p.status
                 FROM project_applications pa
                 JOIN projects p ON p.id=pa.project_id
                 WHERE pa.id=? AND pa.status='accepted'`,
                [project_application_id]
            );

            if (!rows.length || rows[0].status !== "completed") {
                return res.status(400).json({
                    message: "Only completed projects can be reviewed."
                });
            }

            const record = rows[0];

            if (Number(record.user_id) === Number(req.user.id)) {
                reviewedUserId = record.applicant_id;
            } else if (Number(record.applicant_id) === Number(req.user.id)) {
                reviewedUserId = record.user_id;
            } else {
                return res.status(403).json({
                    message: "You are not part of this project."
                });
            }
        }

        const duplicateQuery = service_request_id
            ? `SELECT id FROM reviews
               WHERE reviewer_id=? AND service_request_id=?`
            : `SELECT id FROM reviews
               WHERE reviewer_id=? AND project_application_id=?`;

        const [existing] = await db.execute(
            duplicateQuery,
            [req.user.id, service_request_id || project_application_id]
        );

        if (existing.length) {
            return res.status(409).json({
                message: "You have already reviewed this completed work."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO reviews (
                reviewer_id,
                reviewed_user_id,
                service_request_id,
                project_application_id,
                rating,
                feedback
            ) VALUES (?,?,?,?,?,?)`,
            [
                req.user.id,
                reviewedUserId,
                service_request_id,
                project_application_id,
                score,
                feedback || null
            ]
        );

        res.status(201).json({
            message: "Thank you for sharing your feedback.",
            review_id: result.insertId
        });
    } catch (error) {
        console.error("Create review", error);
        res.status(500).json({
            message: "Unable to submit your review."
        });
    }
});

module.exports = router;