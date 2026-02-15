const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');

// ============ FORUM (Hall of Echoes) ============

// Get all forum posts
router.get('/forum/posts', auth, async (req, res) => {
    try {
        const { category } = req.query;
        let sql = `
      SELECT fp.*, u.name as author_name, u.role as author_role
      FROM forum_posts fp
      JOIN users u ON fp.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (category) {
            sql += ' AND fp.category = ?';
            params.push(category);
        }

        sql += ' ORDER BY fp.is_pinned DESC, (fp.upvotes - fp.downvotes) DESC, fp.created_at DESC';

        const posts = await dbAll(sql, params);
        res.json(posts);
    } catch (error) {
        console.error('Fetch posts error:', error);
        res.status(500).json({ error: 'Failed to fetch posts' });
    }
});

// Create forum post
router.post('/forum/posts', auth, async (req, res) => {
    try {
        const { title, content, category } = req.body;

        const result = await dbRun(
            'INSERT INTO forum_posts (user_id, title, content, category) VALUES (?, ?, ?, ?)',
            [req.user.id, title, content, category]
        );

        res.status(201).json({ message: 'Post created successfully', id: result.id });
    } catch (error) {
        console.error('Create post error:', error);
        res.status(500).json({ error: 'Failed to create post' });
    }
});

// Get single post with comments
router.get('/forum/posts/:id', auth, async (req, res) => {
    try {
        const post = await dbGet(`
      SELECT fp.*, u.name as author_name, u.role as author_role
      FROM forum_posts fp
      JOIN users u ON fp.user_id = u.id
      WHERE fp.id = ?
    `, [req.params.id]);

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        const comments = await dbAll(`
      SELECT fc.*, u.name as author_name, u.role as author_role
      FROM forum_comments fc
      JOIN users u ON fc.user_id = u.id
      WHERE fc.post_id = ?
      ORDER BY (fc.upvotes - fc.downvotes) DESC, fc.created_at ASC
    `, [req.params.id]);

        res.json({ post, comments });
    } catch (error) {
        console.error('Fetch post error:', error);
        res.status(500).json({ error: 'Failed to fetch post' });
    }
});

// Add comment to post
router.post('/forum/posts/:id/comments', auth, async (req, res) => {
    try {
        const { content } = req.body;

        const result = await dbRun(
            'INSERT INTO forum_comments (post_id, user_id, content) VALUES (?, ?, ?)',
            [req.params.id, req.user.id, content]
        );

        res.status(201).json({ message: 'Comment added', id: result.id });
    } catch (error) {
        console.error('Add comment error:', error);
        res.status(500).json({ error: 'Failed to add comment' });
    }
});

// Upvote post
router.post('/forum/posts/:id/upvote', auth, async (req, res) => {
    try {
        await dbRun(
            'UPDATE forum_posts SET upvotes = upvotes + 1 WHERE id = ?',
            [req.params.id]
        );

        res.json({ message: 'Upvoted' });
    } catch (error) {
        console.error('Upvote error:', error);
        res.status(500).json({ error: 'Failed to upvote' });
    }
});

// Downvote post
router.post('/forum/posts/:id/downvote', auth, async (req, res) => {
    try {
        await dbRun(
            'UPDATE forum_posts SET downvotes = downvotes + 1 WHERE id = ?',
            [req.params.id]
        );

        res.json({ message: 'Downvoted' });
    } catch (error) {
        console.error('Downvote error:', error);
        res.status(500).json({ error: 'Failed to downvote' });
    }
});

// Pin post (Admin only)
router.patch('/forum/posts/:id/pin', auth, authorize('admin'), async (req, res) => {
    try {
        const { is_pinned } = req.body;

        await dbRun(
            'UPDATE forum_posts SET is_pinned = ? WHERE id = ?',
            [is_pinned ? 1 : 0, req.params.id]
        );

        res.json({ message: 'Post pin status updated' });
    } catch (error) {
        console.error('Pin post error:', error);
        res.status(500).json({ error: 'Failed to update pin status' });
    }
});

// ============ CAMPUS NAVIGATION ============

// Get all campus locations
router.get('/locations', auth, async (req, res) => {
    try {
        const { category, search } = req.query;
        let sql = 'SELECT * FROM campus_locations WHERE 1=1';
        const params = [];

        if (category) {
            sql += ' AND category = ?';
            params.push(category);
        }
        if (search) {
            sql += ' AND (name LIKE ? OR description LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        sql += ' ORDER BY category, name';

        const locations = await dbAll(sql, params);
        res.json(locations);
    } catch (error) {
        console.error('Fetch locations error:', error);
        res.status(500).json({ error: 'Failed to fetch locations' });
    }
});

// Add location (Admin only)
router.post('/locations', auth, authorize('admin'), async (req, res) => {
    try {
        const { name, category, description, latitude, longitude, building, floor } = req.body;

        const result = await dbRun(
            'INSERT INTO campus_locations (name, category, description, latitude, longitude, building, floor) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, category, description, latitude, longitude, building, floor]
        );

        res.status(201).json({ message: 'Location added', id: result.id });
    } catch (error) {
        console.error('Add location error:', error);
        res.status(500).json({ error: 'Failed to add location' });
    }
});

// ============ EMERGENCY SOS ============

// Create emergency alert
router.post('/emergency', auth, async (req, res) => {
    try {
        const { location, latitude, longitude, message } = req.body;

        const result = await dbRun(
            'INSERT INTO emergency_alerts (user_id, location, latitude, longitude, message) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, location, latitude, longitude, message]
        );

        // In production, this would trigger notifications to security
        console.log(`🚨 EMERGENCY ALERT from user ${req.user.id} at ${location}`);

        res.status(201).json({ message: 'Emergency alert sent', id: result.id });
    } catch (error) {
        console.error('Emergency alert error:', error);
        res.status(500).json({ error: 'Failed to send alert' });
    }
});

// Get all emergency alerts (Admin/Authority only)
router.get('/emergency', auth, authorize('admin', 'authority'), async (req, res) => {
    try {
        const { status } = req.query;
        let sql = `
      SELECT ea.*, u.name, u.email, u.phone
      FROM emergency_alerts ea
      JOIN users u ON ea.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (status) {
            sql += ' AND ea.status = ?';
            params.push(status);
        }

        sql += ' ORDER BY ea.created_at DESC';

        const alerts = await dbAll(sql, params);
        res.json(alerts);
    } catch (error) {
        console.error('Fetch alerts error:', error);
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

// Update emergency alert status
router.patch('/emergency/:id/status', auth, authorize('admin', 'authority'), async (req, res) => {
    try {
        const { status } = req.body;

        await dbRun(
            'UPDATE emergency_alerts SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        res.json({ message: 'Alert status updated' });
    } catch (error) {
        console.error('Update alert error:', error);
        res.status(500).json({ error: 'Failed to update alert' });
    }
});

module.exports = router;
