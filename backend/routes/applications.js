
const express = require("express");
const router = express.Router();

const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

// Protect all application routes
router.use(authMiddleware);

// GET - Get logged-in user's applications
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM applications
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to retrieve applications",
    });
  }
});

// GET - Get one application
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM applications
       WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to retrieve application",
    });
  }
});

// POST - Add application
router.post("/", async (req, res) => {
  try {
    const {
      company_name,
      position,
      job_type,
      location,
      application_date,
      status,
      job_url,
      notes,
    } = req.body;

    if (!company_name || !position) {
      return res.status(400).json({
        message: "Company name and position are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO applications
       (user_id, company_name, position, job_type, location,
        application_date, status, job_url, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        req.user.id,
        company_name,
        position,
        job_type || null,
        location || null,
        application_date || null,
        status || "Applied",
        job_url || null,
        notes || null,
      ]
    );

    res.status(201).json({
      message: "Application added successfully",
      application: result.rows[0],
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to add application",
    });
  }
});

// PUT - Update application
router.put("/:id", async (req, res) => {
  try {
    const {
      company_name,
      position,
      job_type,
      location,
      application_date,
      status,
      job_url,
      notes,
    } = req.body;

    if (!company_name || !position) {
      return res.status(400).json({
        message: "Company name and position are required",
      });
    }

    const result = await pool.query(
      `UPDATE applications
       SET company_name = $1,
           position = $2,
           job_type = $3,
           location = $4,
           application_date = $5,
           status = $6,
           job_url = $7,
           notes = $8
       WHERE id = $9 AND user_id = $10
       RETURNING *`,
      [
        company_name,
        position,
        job_type || null,
        location || null,
        application_date || null,
        status || "Applied",
        job_url || null,
        notes || null,
        req.params.id,
        req.user.id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.status(200).json({
      message: "Application updated successfully",
      application: result.rows[0],
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to update application",
    });
  }
});

// DELETE - Delete application
router.delete("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM applications
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.status(200).json({
      message: "Application deleted successfully",
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: "Failed to delete application",
    });
  }
});

module.exports = router;
