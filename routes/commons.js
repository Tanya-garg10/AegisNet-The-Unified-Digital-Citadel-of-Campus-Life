const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');
const multer = require('multer');
const path = require('path');

// Configure multer for lost & found images
const storage = multer.diskStorage({
    destination: './uploads/lostfound/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }
});

// ============ RIDE SHARING ============

// Get all active rides
router.get('/rides', auth, async (req, res) => {
    try {
        const { destination, date } = req.query;
        let sql = `
      SELECT r.*, u.name as driver_name, u.phone as driver_phone
      FROM rides r
      JOIN users u ON r.user_id = u.id
      WHERE r.status = 'active'
    `;
        const params = [];

        if (destination) {
            sql += ' AND r.destination LIKE ?';
            params.push(`%${destination}%`);
        }
        if (date) {
            sql += ' AND r.departure_date = ?';
            params.push(date);
        }

        sql += ' ORDER BY r.departure_date ASC, r.departure_time ASC';

        const rides = await dbAll(sql, params);
        res.json(rides);
    } catch (error) {
        console.error('Fetch rides error:', error);
        res.status(500).json({ error: 'Failed to fetch rides' });
    }
});

// Post a ride
router.post('/rides', auth, async (req, res) => {
    try {
        const { destination, departure_location, departure_date, departure_time, available_seats, cost_per_person, vehicle_type, contact_number } = req.body;

        const result = await dbRun(
            `INSERT INTO rides (user_id, destination, departure_location, departure_date, departure_time, available_seats, cost_per_person, vehicle_type, contact_number) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [req.user.id, destination, departure_location, departure_date, departure_time, available_seats, cost_per_person, vehicle_type, contact_number]
        );

        res.status(201).json({ message: 'Ride posted successfully', id: result.id });
    } catch (error) {
        console.error('Post ride error:', error);
        res.status(500).json({ error: 'Failed to post ride' });
    }
});

// Request to join a ride
router.post('/rides/:id/request', auth, async (req, res) => {
    try {
        const { seats_requested } = req.body;

        // Check if already requested
        const existing = await dbGet(
            'SELECT id FROM ride_requests WHERE ride_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (existing) {
            return res.status(400).json({ error: 'Already requested this ride' });
        }

        const result = await dbRun(
            'INSERT INTO ride_requests (ride_id, user_id, seats_requested) VALUES (?, ?, ?)',
            [req.params.id, req.user.id, seats_requested]
        );

        res.status(201).json({ message: 'Ride request sent', id: result.id });
    } catch (error) {
        console.error('Ride request error:', error);
        res.status(500).json({ error: 'Failed to request ride' });
    }
});

// Get ride requests (for ride owner)
router.get('/rides/:id/requests', auth, async (req, res) => {
    try {
        const requests = await dbAll(`
      SELECT rr.*, u.name, u.email, u.phone
      FROM ride_requests rr
      JOIN users u ON rr.user_id = u.id
      JOIN rides r ON rr.ride_id = r.id
      WHERE rr.ride_id = ? AND r.user_id = ?
      ORDER BY rr.created_at DESC
    `, [req.params.id, req.user.id]);

        res.json(requests);
    } catch (error) {
        console.error('Fetch ride requests error:', error);
        res.status(500).json({ error: 'Failed to fetch requests' });
    }
});

// Update ride request status
router.patch('/ride-requests/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;

        await dbRun(
            'UPDATE ride_requests SET status = ? WHERE id = ?',
            [status, req.params.id]
        );

        res.json({ message: 'Request status updated' });
    } catch (error) {
        console.error('Update request error:', error);
        res.status(500).json({ error: 'Failed to update request' });
    }
});

// ============ FREELANCE MARKETPLACE ============

// Get all gigs
router.get('/gigs', auth, async (req, res) => {
    try {
        const { category, status } = req.query;
        let sql = `
      SELECT g.*, u.name as poster_name, u.department
      FROM gigs g
      JOIN users u ON g.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (category) {
            sql += ' AND g.category = ?';
            params.push(category);
        }
        if (status) {
            sql += ' AND g.status = ?';
            params.push(status);
        } else {
            sql += ' AND g.status = ?';
            params.push('open');
        }

        sql += ' ORDER BY g.created_at DESC';

        const gigs = await dbAll(sql, params);
        res.json(gigs);
    } catch (error) {
        console.error('Fetch gigs error:', error);
        res.status(500).json({ error: 'Failed to fetch gigs' });
    }
});

// Post a gig
router.post('/gigs', auth, async (req, res) => {
    try {
        const { title, description, category, budget, deadline, required_skills } = req.body;

        const result = await dbRun(
            'INSERT INTO gigs (user_id, title, description, category, budget, deadline, required_skills) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, title, description, category, budget, deadline, required_skills]
        );

        res.status(201).json({ message: 'Gig posted successfully', id: result.id });
    } catch (error) {
        console.error('Post gig error:', error);
        res.status(500).json({ error: 'Failed to post gig' });
    }
});

// Submit proposal for gig
router.post('/gigs/:id/propose', auth, async (req, res) => {
    try {
        const { proposal_text, proposed_amount } = req.body;

        // Check if already proposed
        const existing = await dbGet(
            'SELECT id FROM gig_proposals WHERE gig_id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (existing) {
            return res.status(400).json({ error: 'Already submitted proposal' });
        }

        const result = await dbRun(
            'INSERT INTO gig_proposals (gig_id, user_id, proposal_text, proposed_amount) VALUES (?, ?, ?, ?)',
            [req.params.id, req.user.id, proposal_text, proposed_amount]
        );

        res.status(201).json({ message: 'Proposal submitted', id: result.id });
    } catch (error) {
        console.error('Submit proposal error:', error);
        res.status(500).json({ error: 'Failed to submit proposal' });
    }
});

// Get proposals for a gig
router.get('/gigs/:id/proposals', auth, async (req, res) => {
    try {
        const proposals = await dbAll(`
      SELECT gp.*, u.name, u.email, u.department
      FROM gig_proposals gp
      JOIN users u ON gp.user_id = u.id
      JOIN gigs g ON gp.gig_id = g.id
      WHERE gp.gig_id = ? AND g.user_id = ?
      ORDER BY gp.created_at DESC
    `, [req.params.id, req.user.id]);

        res.json(proposals);
    } catch (error) {
        console.error('Fetch proposals error:', error);
        res.status(500).json({ error: 'Failed to fetch proposals' });
    }
});

// ============ LOST & FOUND ============

// Get all lost & found items
router.get('/lost-found', auth, async (req, res) => {
    try {
        const { type, category, status } = req.query;
        let sql = `
      SELECT lf.*, u.name as poster_name
      FROM lost_found lf
      JOIN users u ON lf.user_id = u.id
      WHERE 1=1
    `;
        const params = [];

        if (type) {
            sql += ' AND lf.type = ?';
            params.push(type);
        }
        if (category) {
            sql += ' AND lf.category = ?';
            params.push(category);
        }
        if (status) {
            sql += ' AND lf.status = ?';
            params.push(status);
        } else {
            sql += ' AND lf.status = ?';
            params.push('active');
        }

        sql += ' ORDER BY lf.created_at DESC';

        const items = await dbAll(sql, params);
        res.json(items);
    } catch (error) {
        console.error('Fetch lost/found error:', error);
        res.status(500).json({ error: 'Failed to fetch items' });
    }
});

// Post lost/found item
router.post('/lost-found', auth, upload.single('image'), async (req, res) => {
    try {
        const { type, item_name, description, category, location, date, contact_info } = req.body;
        const imageUrl = req.file ? `/uploads/lostfound/${req.file.filename}` : null;

        const result = await dbRun(
            'INSERT INTO lost_found (user_id, type, item_name, description, category, location, date, image_url, contact_info) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, type, item_name, description, category, location, date, imageUrl, contact_info]
        );

        res.status(201).json({ message: 'Item posted successfully', id: result.id });
    } catch (error) {
        console.error('Post lost/found error:', error);
        res.status(500).json({ error: 'Failed to post item' });
    }
});

// Update lost/found status
router.patch('/lost-found/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;

        await dbRun(
            'UPDATE lost_found SET status = ? WHERE id = ? AND user_id = ?',
            [status, req.params.id, req.user.id]
        );

        res.json({ message: 'Status updated' });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ error: 'Failed to update status' });
    }
});

module.exports = router;
