
require("dotenv").config({
    path: require("path").resolve(__dirname, "../.env")
});

const bcrypt = require("bcrypt");
const db = require("../config/db");

const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin1234";

async function ensureColumn(table, column, definition) {
    const [rows] = await db.execute(
        `SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = ?
         AND COLUMN_NAME = ?`,
        [table, column]
    );

    if (!rows.length) {
        await db.query(
            `ALTER TABLE \`${table}\`
             ADD COLUMN \`${column}\` ${definition}`
        );

        console.log(`Added ${table}.${column}`);
    }
}

async function createAdmin() {
    try {
        // Add account activation support if missing.
        await ensureColumn(
            "users",
            "is_active",
            "TINYINT(1) NOT NULL DEFAULT 1"
        );

        // Create platform settings table.
        await db.execute(`
            CREATE TABLE IF NOT EXISTS platform_settings (
                id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
                setting_key VARCHAR(100) NOT NULL UNIQUE,
                setting_value TEXT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                    ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);

        // Insert default platform settings.
        await db.execute(`
            INSERT IGNORE INTO platform_settings
                (setting_key, setting_value)
            VALUES
                ('website_name', 'SkillSpace'),
                ('support_email', 'support@skillspace.edu')
        `);

        // Check whether the admin account already exists.
        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [ADMIN_EMAIL]
        );

        const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
        let adminId;

        if (existing.length) {
            adminId = existing[0].id;

            await db.execute(
                `UPDATE users
                 SET password_hash = ?,
                     role = 'admin',
                     is_active = 1
                 WHERE id = ?`,
                [passwordHash, adminId]
            );

            console.log("Existing admin account refreshed.");
        } else {
            const [result] = await db.execute(
                `INSERT INTO users
                    (email, password_hash, role, is_active)
                 VALUES (?, ?, 'admin', 1)`,
                [ADMIN_EMAIL, passwordHash]
            );

            adminId = result.insertId;
            console.log("Admin account created.");
        }

        // Check whether the admin already has a profile.
        const [profile] = await db.execute(
            "SELECT user_id FROM profiles WHERE user_id = ?",
            [adminId]
        );

        if (!profile.length) {
            await db.execute(
                `INSERT INTO profiles
                    (user_id, full_name, email)
                 VALUES (?, 'Administrator', ?)`,
                [adminId, ADMIN_EMAIL]
            );
        }

        // Display the created account.
        const [account] = await db.execute(
            `SELECT id, email, role, is_active, created_at
             FROM users
             WHERE id = ?`,
            [adminId]
        );

        console.log("\nAdmin setup completed:");
        console.table(account);

        console.log("Email:", ADMIN_EMAIL);
        console.log("Password:", ADMIN_PASSWORD);
        console.log("\nChange this test password before public deployment.");

    } catch (error) {
        console.error("Admin setup failed:", error);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

createAdmin();
