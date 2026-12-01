
const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

// GET all interviews belonging to the logged-in user
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT 
                i.*,
                a.company_name,
                a.position
             FROM interviews i
             JOIN applications a ON i.application_id = a.id
             WHERE a.user_id = $1
             ORDER BY i.interview_date ASC`,
            [req.user.id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Get interviews error:", error);
        res.status(500).json({ message: "Failed to load interviews." });
    }
});

// CREATE a new interview
router.post("/", async (req, res) => {
    try {
        const {
            application_id,
            interview_date,
            interview_round,
            interview_type,
            interview_link,
            notes
        } = req.body;

        if (!application_id || !interview_date) {
            return res.status(400).json({
                message: "Application and interview date are required."
            });
        }

        // Check whether the application belongs to this user
        const application = await pool.query(
            "SELECT id FROM applications WHERE id = $1 AND user_id = $2",
            [application_id, req.user.id]
        );

        if (application.rows.length === 0) {
            return res.status(404).json({
                message: "Application not found."
            });
        }

        const result = await pool.query(
            `INSERT INTO interviews
             (application_id, interview_date, interview_round,
              interview_type, interview_link, notes)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                application_id,
                interview_date,
                interview_round || "First Round",
                interview_type || "Online",
                interview_link || null,
                notes || null
            ]
        );

        res.status(201).json({
            message: "Interview scheduled successfully!",
            interview: result.rows[0]
        });
    } catch (error) {
        console.error("Create interview error:", error);
        res.status(500).json({ message: "Failed to schedule interview." });
    }
});

// UPDATE an interview
router.put("/:id", async (req, res) => {
    try {
        const {
            interview_date,
            interview_round,
            interview_type,
            interview_link,
            notes,
            status
        } = req.body;

        const result = await pool.query(
            `UPDATE interviews i
             SET interview_date = COALESCE($1, i.interview_date),
                 interview_round = COALESCE($2, i.interview_round),
                 interview_type = COALESCE($3, i.interview_type),
                 interview_link = COALESCE($4, i.interview_link),
                 notes = COALESCE($5, i.notes),
                 status = COALESCE($6, i.status)
             FROM applications a
             WHERE i.application_id = a.id
               AND i.id = $7
               AND a.user_id = $8
             RETURNING i.*`,
            [
                interview_date || null,
                interview_round || null,
                interview_type || null,
                interview_link || null,
                notes || null,
                status || null,
                req.params.id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Interview not found."
            });
        }

        res.json({
            message: "Interview updated successfully!",
            interview: result.rows[0]
        });
    } catch (error) {
        console.error("Update interview error:", error);
        res.status(500).json({ message: "Failed to update interview." });
    }
});

// DELETE an interview
router.delete("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM interviews i
             USING applications a
             WHERE i.application_id = a.id
               AND i.id = $1
               AND a.user_id = $2
             RETURNING i.id`,
            [req.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Interview not found."
            });
        }

        res.json({ message: "Interview deleted successfully!" });
    } catch (error) {
        console.error("Delete interview error:", error);
        res.status(500).json({ message: "Failed to delete interview." });
    }
});

module.exports = router;
