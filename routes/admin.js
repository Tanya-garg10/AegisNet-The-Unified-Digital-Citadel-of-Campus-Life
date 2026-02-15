const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbGet, dbAll } = require('../config/database');

// Get all users (Admin only)
router.get('/users', auth, authorize('admin'), async (req, res) => {
    try {
        const users = await dbAll('SELECT id, email, name, role, department, created_at FROM users ORDER BY created_at DESC');
        res.json(users);
    } catch (error) {
        console.error('Fetch users error:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Get system statistics (Admin only)
router.get('/stats', auth, authorize('admin'), async (req, res) => {
    try {
        const userStats = await dbGet(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students,
        SUM(CASE WHEN role = 'faculty' THEN 1 ELSE 0 END) as faculty,
        SUM(CASE WHEN role = 'authority' THEN 1 ELSE 0 END) as authorities
      FROM users
    `);

        const grievanceStats = await dbGet(`
      SELECT 
        COUNT(*) as total_grievances,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'submitted' THEN 1 ELSE 0 END) as pending
      FROM grievances
    `);

        const opportunityStats = await dbGet(`
      SELECT 
        COUNT(*) as total_opportunities,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active
      FROM opportunities
    `);

        const applicationStats = await dbGet('SELECT COUNT(*) as total_applications FROM applications');

        res.json({
            users: userStats,
            grievances: grievanceStats,
            opportunities: opportunityStats,
            applications: applicationStats
        });
    } catch (error) {
        console.error('Fetch stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

// Get recent activity (Admin only)
router.get('/activity', auth, authorize('admin'), async (req, res) => {
    try {
        const recentGrievances = await dbAll(`
      SELECT 'grievance' as type, id, title as description, created_at 
      FROM grievances 
      ORDER BY created_at DESC 
      LIMIT 10
    `);

        const recentApplications = await dbAll(`
      SELECT 'application' as type, id, 'New application submitted' as description, applied_at as created_at 
      FROM applications 
      ORDER BY applied_at DESC 
      LIMIT 10
    `);

        const activity = [...recentGrievances, ...recentApplications]
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, 20);

        res.json(activity);
    } catch (error) {
        console.error('Fetch activity error:', error);
        res.status(500).json({ error: 'Failed to fetch activity' });
    }
});

module.exports = router;
