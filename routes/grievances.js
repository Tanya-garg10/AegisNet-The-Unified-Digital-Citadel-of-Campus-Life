const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: './uploads/grievances/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Only images and PDFs allowed'));
        }
    }
});

// Submit grievance
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { title, description, category, priority, location, is_anonymous } = req.body;
        const userId = is_anonymous === 'true' ? null : req.user.id;
        const imageUrl = req.file ? `/uploads/grievances/${req.file.filename}` : null;

        const result = await dbRun(
            `INSERT INTO grievances (user_id, title, description, category, priority, location, image_url, is_anonymous) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, title, description, category, priority, location, imageUrl, is_anonymous === 'true' ? 1 : 0]
        );

        res.status(201).json({ message: 'Grievance submitted successfully', id: result.id });
    } catch (error) {
        console.error('Grievance submission error:', error);
        res.status(500).json({ error: 'Failed to submit grievance' });
    }
});

// Get all grievances (with filters)
router.get('/', auth, async (req, res) => {
    try {
        const { category, status, priority } = req.query;
        let sql = `SELECT g.*, u.name as submitter_name FROM grievances g 
               LEFT JOIN users u ON g.user_id = u.id WHERE 1=1`;
        const params = [];

        if (category) {
            sql += ' AND g.category = ?';
            params.push(category);
        }
        if (status) {
            sql += ' AND g.status = ?';
            params.push(status);
        }
        if (priority) {
            sql += ' AND g.priority = ?';
            params.push(priority);
        }

        // Students see only their own grievances
        if (req.user.role === 'student') {
            sql += ' AND (g.user_id = ? OR g.is_anonymous = 1)';
            params.push(req.user.id);
        }

        sql += ' ORDER BY g.created_at DESC';

        const grievances = await dbAll(sql, params);
        res.json(grievances);
    } catch (error) {
        console.error('Fetch grievances error:', error);
        res.status(500).json({ error: 'Failed to fetch grievances' });
    }
});

// Get single grievance
router.get('/:id', auth, async (req, res) => {
    try {
        const grievance = await dbGet(
            `SELECT g.*, u.name as submitter_name FROM grievances g 
       LEFT JOIN users u ON g.user_id = u.id WHERE g.id = ?`,
            [req.params.id]
        );

        if (!grievance) {
            return res.status(404).json({ error: 'Grievance not found' });
        }

        res.json(grievance);
    } catch (error) {
        console.error('Fetch grievance error:', error);
        res.status(500).json({ error: 'Failed to fetch grievance' });
    }
});

// Update grievance status (Authority/Admin only)
router.patch('/:id/status', auth, authorize('authority', 'admin'), async (req, res) => {
    try {
        const { status, authority_remarks } = req.body;

        await dbRun(
            'UPDATE grievances SET status = ?, authority_remarks = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [status, authority_remarks, req.params.id]
        );

        res.json({ message: 'Grievance updated successfully' });
    } catch (error) {
        console.error('Update grievance error:', error);
        res.status(500).json({ error: 'Failed to update grievance' });
    }
});

// Get grievance statistics (Admin/Authority)
router.get('/stats/overview', auth, authorize('authority', 'admin'), async (req, res) => {
    try {
        const stats = await dbGet(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as submitted,
        SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) as under_review,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved
      FROM grievances
    `);

        res.json(stats);
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

module.exports = router;
