const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for resumes
const storage = multer.diskStorage({
    destination: './uploads/resumes/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Get all opportunities
router.get('/', auth, async (req, res) => {
    try {
        const { status } = req.query;
        let sql = `
      SELECT o.*, u.name as faculty_name, u.department as faculty_department 
      FROM opportunities o
      JOIN users u ON o.faculty_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (status) {
            sql += ' AND o.status = ?';
            params.push(status);
        } else {
            sql += ' AND o.status = ?';
            params.push('active');
        }

        sql += ' ORDER BY o.created_at DESC';

        const opportunities = await dbAll(sql, params);
        res.json(opportunities);
    } catch (error) {
        console.error('Fetch opportunities error:', error);
        res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
});

// Create opportunity (Faculty only)
router.post('/', auth, authorize('faculty'), async (req, res) => {
    try {
        const { title, description, skills_required, duration, stipend, deadline } = req.body;

        const result = await dbRun(
            `INSERT INTO opportunities (faculty_id, title, description, skills_required, duration, stipend, deadline) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, title, description, skills_required, duration, stipend, deadline]
        );

        res.status(201).json({ message: 'Opportunity created successfully', id: result.id });
    } catch (error) {
        console.error('Create opportunity error:', error);
        res.status(500).json({ error: 'Failed to create opportunity' });
    }
});

// Get faculty's opportunities
router.get('/my-postings', auth, authorize('faculty'), async (req, res) => {
    try {
        const opportunities = await dbAll(
            'SELECT * FROM opportunities WHERE faculty_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );

        res.json(opportunities);
    } catch (error) {
        console.error('Fetch my opportunities error:', error);
        res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
});

// Update opportunity status (Faculty only)
router.patch('/:id/status', auth, authorize('faculty'), async (req, res) => {
    try {
        const { status } = req.body;

        await dbRun(
            'UPDATE opportunities SET status = ? WHERE id = ? AND faculty_id = ?',
            [status, req.params.id, req.user.id]
        );

        res.json({ message: 'Opportunity updated successfully' });
    } catch (error) {
        console.error('Update opportunity error:', error);
        res.status(500).json({ error: 'Failed to update opportunity' });
    }
});

// Apply to opportunity (Student only)
router.post('/:id/apply', auth, authorize('student'), upload.single('resume'), async (req, res) => {
    try {
        const { cover_letter } = req.body;
        const resumeUrl = req.file ? `/uploads/resumes/${req.file.filename}` : null;

        // Check if already applied
        const existing = await dbGet(
            'SELECT id FROM applications WHERE opportunity_id = ? AND student_id = ?',
            [req.params.id, req.user.id]
        );

        if (existing) {
            return res.status(400).json({ error: 'Already applied to this opportunity' });
        }

        const result = await dbRun(
            'INSERT INTO applications (opportunity_id, student_id, resume_url, cover_letter) VALUES (?, ?, ?, ?)',
            [req.params.id, req.user.id, resumeUrl, cover_letter]
        );

        res.status(201).json({ message: 'Application submitted successfully', id: result.id });
    } catch (error) {
        console.error('Apply error:', error);
        res.status(500).json({ error: 'Failed to submit application' });
    }
});

// Get student's applications
router.get('/my-applications', auth, authorize('student'), async (req, res) => {
    try {
        const applications = await dbAll(`
      SELECT a.*, o.title, o.description, u.name as faculty_name 
      FROM applications a
      JOIN opportunities o ON a.opportunity_id = o.id
      JOIN users u ON o.faculty_id = u.id
      WHERE a.student_id = ?
      ORDER BY a.applied_at DESC
    `, [req.user.id]);

        res.json(applications);
    } catch (error) {
        console.error('Fetch applications error:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Get applications for an opportunity (Faculty only)
router.get('/:id/applications', auth, authorize('faculty'), async (req, res) => {
    try {
        const applications = await dbAll(`
      SELECT a.*, u.name, u.email, u.department 
      FROM applications a
      JOIN users u ON a.student_id = u.id
      JOIN opportunities o ON a.opportunity_id = o.id
      WHERE a.opportunity_id = ? AND o.faculty_id = ?
      ORDER BY a.applied_at DESC
    `, [req.params.id, req.user.id]);

        res.json(applications);
    } catch (error) {
        console.error('Fetch opportunity applications error:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

// Update application status (Faculty only)
router.patch('/applications/:id/status', auth, authorize('faculty'), async (req, res) => {
    try {
        const { status } = req.body;

        await dbRun(
            `UPDATE applications SET status = ? 
       WHERE id = ? AND opportunity_id IN (SELECT id FROM opportunities WHERE faculty_id = ?)`,
            [status, req.params.id, req.user.id]
        );

        res.json({ message: 'Application status updated' });
    } catch (error) {
        console.error('Update application error:', error);
        res.status(500).json({ error: 'Failed to update application' });
    }
});

module.exports = router;
