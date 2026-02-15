const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for study materials
const storage = multer.diskStorage({
    destination: './uploads/materials/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get all courses
router.get('/', auth, async (req, res) => {
    try {
        const courses = await dbAll('SELECT * FROM courses ORDER BY code');
        res.json(courses);
    } catch (error) {
        console.error('Fetch courses error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
});

// Get student enrollments
router.get('/enrollments', auth, authorize('student'), async (req, res) => {
    try {
        const enrollments = await dbAll(`
      SELECT e.*, c.code, c.name, c.credits, c.department 
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
      ORDER BY e.semester DESC
    `, [req.user.id]);

        res.json(enrollments);
    } catch (error) {
        console.error('Fetch enrollments error:', error);
        res.status(500).json({ error: 'Failed to fetch enrollments' });
    }
});

// Enroll in course
router.post('/enroll', auth, authorize('student'), async (req, res) => {
    try {
        const { course_id, semester } = req.body;

        // Check if already enrolled
        const existing = await dbGet(
            'SELECT id FROM enrollments WHERE student_id = ? AND course_id = ? AND semester = ?',
            [req.user.id, course_id, semester]
        );

        if (existing) {
            return res.status(400).json({ error: 'Already enrolled in this course' });
        }

        const result = await dbRun(
            'INSERT INTO enrollments (student_id, course_id, semester) VALUES (?, ?, ?)',
            [req.user.id, course_id, semester]
        );

        res.status(201).json({ message: 'Enrolled successfully', id: result.id });
    } catch (error) {
        console.error('Enrollment error:', error);
        res.status(500).json({ error: 'Failed to enroll' });
    }
});

// Update attendance
router.patch('/enrollments/:id/attendance', auth, authorize('student'), async (req, res) => {
    try {
        const { attendance_percentage } = req.body;

        await dbRun(
            'UPDATE enrollments SET attendance_percentage = ? WHERE id = ? AND student_id = ?',
            [attendance_percentage, req.params.id, req.user.id]
        );

        res.json({ message: 'Attendance updated' });
    } catch (error) {
        console.error('Update attendance error:', error);
        res.status(500).json({ error: 'Failed to update attendance' });
    }
});

// Get study materials for a course
router.get('/:courseId/materials', auth, async (req, res) => {
    try {
        const materials = await dbAll(`
      SELECT m.*, u.name as uploader_name 
      FROM study_materials m
      JOIN users u ON m.uploaded_by = u.id
      WHERE m.course_id = ?
      ORDER BY m.created_at DESC
    `, [req.params.courseId]);

        res.json(materials);
    } catch (error) {
        console.error('Fetch materials error:', error);
        res.status(500).json({ error: 'Failed to fetch materials' });
    }
});

// Upload study material
router.post('/:courseId/materials', auth, upload.single('file'), async (req, res) => {
    try {
        const { title, type, year, exam_type, tags } = req.body;
        const fileUrl = req.file ? `/uploads/materials/${req.file.filename}` : null;

        if (!fileUrl) {
            return res.status(400).json({ error: 'File is required' });
        }

        const result = await dbRun(
            `INSERT INTO study_materials (course_id, title, type, file_url, uploaded_by, year, exam_type, tags) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.params.courseId, title, type, fileUrl, req.user.id, year, exam_type, tags]
        );

        res.status(201).json({ message: 'Material uploaded successfully', id: result.id });
    } catch (error) {
        console.error('Upload material error:', error);
        res.status(500).json({ error: 'Failed to upload material' });
    }
});

// Get academic events
router.get('/events/calendar', auth, async (req, res) => {
    try {
        const events = await dbAll(`
      SELECT e.*, c.code as course_code, c.name as course_name 
      FROM academic_events e
      LEFT JOIN courses c ON e.course_id = c.id
      WHERE e.event_date >= date('now')
      ORDER BY e.event_date ASC
    `);

        res.json(events);
    } catch (error) {
        console.error('Fetch events error:', error);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// Create academic event (Faculty/Admin)
router.post('/events', auth, authorize('faculty', 'admin'), async (req, res) => {
    try {
        const { title, description, event_date, event_type, course_id } = req.body;

        const result = await dbRun(
            'INSERT INTO academic_events (title, description, event_date, event_type, course_id) VALUES (?, ?, ?, ?, ?)',
            [title, description, event_date, event_type, course_id]
        );

        res.status(201).json({ message: 'Event created successfully', id: result.id });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ error: 'Failed to create event' });
    }
});

module.exports = router;
