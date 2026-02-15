const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { dbRun, dbGet, dbAll } = require('../config/database');

// Get all tasks for student
router.get('/', auth, authorize('student'), async (req, res) => {
    try {
        const { status, category } = req.query;
        let sql = 'SELECT * FROM tasks WHERE student_id = ?';
        const params = [req.user.id];

        if (status) {
            sql += ' AND status = ?';
            params.push(status);
        }
        if (category) {
            sql += ' AND category = ?';
            params.push(category);
        }

        sql += ' ORDER BY deadline ASC, priority DESC';

        const tasks = await dbAll(sql, params);
        res.json(tasks);
    } catch (error) {
        console.error('Fetch tasks error:', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

// Create task
router.post('/', auth, authorize('student'), async (req, res) => {
    try {
        const { title, description, deadline, priority, category } = req.body;

        const result = await dbRun(
            'INSERT INTO tasks (student_id, title, description, deadline, priority, category) VALUES (?, ?, ?, ?, ?, ?)',
            [req.user.id, title, description, deadline, priority, category]
        );

        res.status(201).json({ message: 'Task created successfully', id: result.id });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// Update task
router.patch('/:id', auth, authorize('student'), async (req, res) => {
    try {
        const { title, description, deadline, priority, status, category } = req.body;

        await dbRun(
            `UPDATE tasks SET title = ?, description = ?, deadline = ?, priority = ?, status = ?, category = ? 
       WHERE id = ? AND student_id = ?`,
            [title, description, deadline, priority, status, category, req.params.id, req.user.id]
        );

        res.json({ message: 'Task updated successfully' });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ error: 'Failed to update task' });
    }
});

// Delete task
router.delete('/:id', auth, authorize('student'), async (req, res) => {
    try {
        await dbRun('DELETE FROM tasks WHERE id = ? AND student_id = ?', [req.params.id, req.user.id]);
        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ error: 'Failed to delete task' });
    }
});

// Get task statistics
router.get('/stats/overview', auth, authorize('student'), async (req, res) => {
    try {
        const stats = await dbGet(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
      FROM tasks
      WHERE student_id = ?
    `, [req.user.id]);

        res.json(stats);
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ error: 'Failed to fetch statistics' });
    }
});

module.exports = router;
