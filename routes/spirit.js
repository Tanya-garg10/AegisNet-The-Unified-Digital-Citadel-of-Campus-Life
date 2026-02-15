const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for club logos and event images
const storage = multer.diskStorage({
    destination: './uploads/clubs/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ============ CLUB MANAGEMENT ============

// Get all clubs
router.get('/clubs', auth, async (req, res) => {
    try {
        const { category } = req.query;
        let sql = `
      SELECT c.*, 
             u1.name as advisor_name,
             u2.name as president_name,
             (SELECT COUNT(*) FROM club_members WHERE club_id = c.id) as member_count
      FROM clubs c
      LEFT JOIN users u1 ON c.faculty_advisor = u1.id
      LEFT JOIN users u2 ON c.president_id = u2.id
      WHERE 1=1
    `;
        const params = [];

        if (category) {
            sql += ' AND c.category = ?';
            params.push(category);
        }

        sql += ' ORDER BY c.name';

        const clubs = await dbAll(sql, params);
        res.json(clubs);
    } catch (error) {
        console.error('Fetch clubs error:', error);
        res.status(500).json({ error: 'Failed to fetch clubs' });
    }
});

// Get single club details
router.get('/clubs/:id', auth, async (req, res) => {
    try {
        const club = await dbGet(`
      SELECT c.*, 
             u1.name as advisor_name, u1.email as advisor_email,
             u2.name as president_name, u2.email as president_email
      FROM clubs c
      LEFT JOIN users u1 ON c.faculty_advisor = u1.id
      LEFT JOIN users u2 ON c.president_id = u2.id
      WHERE c.id = ?
    `, [req.params.id]);

        if (!club) {
            return res.status(404).json({ error: 'Club not found' });
        }

        // Get members
        const members = await dbAll(`
      SELECT cm.*, u.name, u.email, u.department
      FROM club_members cm
      JOIN users u ON cm.user_id = u.id
      WHERE cm.club_id = ?
      ORDER BY cm.role DESC, cm.joined_at ASC
    `, [req.params.id]);

        // Get upcoming events
        const events = await dbAll(`
      SELECT * FROM club_events
      WHERE club_id = ? AND event_date >= date('now')
      ORDER BY event_date ASC
    `, [req.params.id]);

        res.json({ club, members, events });
    } catch (error) {
        console.error('Fetch club error:', error);
        res.status(500).json({ error: 'Failed to fetch club' });
    }
});

// Create club (Faculty/Admin only)
router.post('/clubs', auth, authorize('faculty', 'admin'), upload.single('logo'), async (req, res) => {
    try {
        const { name, description, category, president_id } = req.body;
        const logoUrl = req.file ? `/uploads/clubs/${req.file.filename}` : null;

        const result = await dbRun(
            'INSERT INTO clubs (name, description, category, faculty_advisor, president_id, logo_url) VALUES (?, ?, ?, ?, ?, ?)',
            [name, description, category, req.user.id, president_id, logoUrl]
        );

        res.status(201).json({ message: 'Club created successfully', id: result.id });
    } catch (error) {
        console.error('Create club error:', error);
        res.status(500).json({ error: 'Failed to create club' });
    }
});

// Join club
router.post('/clubs/:id/join', auth, async (req, res) => {
    try {
        // Check if already a member
        const existing = await dbGet(
            'SELECT id FROM club_members WHERE club_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (existing) {
            return res.status(400).json({ error: 'Already a member' });
        }

        const result = await dbRun(
            'INSERT INTO club_members (club_id, user_id) VALUES (?, ?)',
            [req.params.id, req.user.id]
        );

        res.status(201).json({ message: 'Joined club successfully', id: result.id });
    } catch (error) {
        console.error('Join club error:', error);
        res.status(500).json({ error: 'Failed to join club' });
    }
});

// Leave club
router.delete('/clubs/:id/leave', auth, async (req, res) => {
    try {
        await dbRun(
            'DELETE FROM club_members WHERE club_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        res.json({ message: 'Left club successfully' });
    } catch (error) {
        console.error('Leave club error:', error);
        res.status(500).json({ error: 'Failed to leave club' });
    }
});

// Get user's clubs
router.get('/my-clubs', auth, async (req, res) => {
    try {
        const clubs = await dbAll(`
      SELECT c.*, cm.role, cm.joined_at
      FROM clubs c
      JOIN club_members cm ON c.id = cm.club_id
      WHERE cm.user_id = ?
      ORDER BY c.name
    `, [req.user.id]);

        res.json(clubs);
    } catch (error) {
        console.error('Fetch my clubs error:', error);
        res.status(500).json({ error: 'Failed to fetch clubs' });
    }
});

// ============ CLUB EVENTS ============

// Get all club events
router.get('/events', auth, async (req, res) => {
    try {
        const { club_id, upcoming } = req.query;
        let sql = `
      SELECT ce.*, c.name as club_name
      FROM club_events ce
      JOIN clubs c ON ce.club_id = c.id
      WHERE 1=1
    `;
        const params = [];

        if (club_id) {
            sql += ' AND ce.club_id = ?';
            params.push(club_id);
        }
        if (upcoming === 'true') {
            sql += ' AND ce.event_date >= date("now")';
        }

        sql += ' ORDER BY ce.event_date ASC';

        const events = await dbAll(sql, params);
        res.json(events);
    } catch (error) {
        console.error('Fetch events error:', error);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// Create club event
router.post('/clubs/:id/events', auth, upload.single('image'), async (req, res) => {
    try {
        const { title, description, event_date, event_time, location } = req.body;
        const imageUrl = req.file ? `/uploads/clubs/${req.file.filename}` : null;

        // Verify user is a member or admin
        const isMember = await dbGet(
            'SELECT id FROM club_members WHERE club_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (!isMember && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Must be a club member to create events' });
        }

        const result = await dbRun(
            'INSERT INTO club_events (club_id, title, description, event_date, event_time, location, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.params.id, title, description, event_date, event_time, location, imageUrl]
        );

        res.status(201).json({ message: 'Event created successfully', id: result.id });
    } catch (error) {
        console.error('Create event error:', error);
        res.status(500).json({ error: 'Failed to create event' });
    }
});

// ============ ANNOUNCEMENTS ============

// Get all announcements
router.get('/announcements', auth, async (req, res) => {
    try {
        const { category, priority } = req.query;
        let sql = `
      SELECT a.*, u.name as author_name, u.role as author_role
      FROM announcements a
      JOIN users u ON a.user_id = u.id
      WHERE a.is_active = 1
    `;
        const params = [];

        if (category) {
            sql += ' AND a.category = ?';
            params.push(category);
        }
        if (priority) {
            sql += ' AND a.priority = ?';
            params.push(priority);
        }

        // Filter by target audience
        sql += ' AND (a.target_audience = "all" OR a.target_audience = ?)';
        params.push(req.user.role);

        sql += ' ORDER BY a.priority DESC, a.created_at DESC';

        const announcements = await dbAll(sql, params);
        res.json(announcements);
    } catch (error) {
        console.error('Fetch announcements error:', error);
        res.status(500).json({ error: 'Failed to fetch announcements' });
    }
});

// Create announcement (Faculty/Admin only)
router.post('/announcements', auth, authorize('faculty', 'admin'), async (req, res) => {
    try {
        const { title, content, category, priority, target_audience } = req.body;

        const result = await dbRun(
            'INSERT INTO announcements (user_id, title, content, category, priority, target_audience) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id, title, content, category, priority || 'normal', target_audience || 'all']
        );

        res.status(201).json({ message: 'Announcement created successfully', id: result.id });
    } catch (error) {
        console.error('Create announcement error:', error);
        res.status(500).json({ error: 'Failed to create announcement' });
    }
});

// Update announcement status (Admin only)
router.patch('/announcements/:id/status', auth, authorize('admin'), async (req, res) => {
    try {
        const { is_active } = req.body;

        await dbRun(
            'UPDATE announcements SET is_active = ? WHERE id = ?',
            [is_active ? 1 : 0, req.params.id]
        );

        res.json({ message: 'Announcement status updated' });
    } catch (error) {
        console.error('Update announcement error:', error);
        res.status(500).json({ error: 'Failed to update announcement' });
    }
});

// Get announcement categories
router.get('/announcements/categories', auth, async (req, res) => {
    try {
        const categories = [
            { value: 'academic', label: 'Academic' },
            { value: 'events', label: 'Events' },
            { value: 'administrative', label: 'Administrative' },
            { value: 'emergency', label: 'Emergency' },
            { value: 'general', label: 'General' }
        ];
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

module.exports = router;
