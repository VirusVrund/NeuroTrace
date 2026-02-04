const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticateToken, requireStudent } = require('../middleware/auth');
const { analyzeCognitiveBehavior } = require('../utils/cognitiveAnalysis');

// In-memory attempt store
const attempts = [];

/**
 * POST /api/attempts
 * Submit a new attempt (Student only)
 */
router.post('/', authenticateToken, requireStudent, (req, res) => {
    const {
        questionId,
        timeToFirstInput,
        totalTimeSpent,
        answerEdits,
        finalAnswer,
        reasoningText
    } = req.body;

    // Validation
    if (!questionId || timeToFirstInput === undefined || totalTimeSpent === undefined ||
        answerEdits === undefined || !finalAnswer) {
        return res.status(400).json({
            error: 'questionId, timeToFirstInput, totalTimeSpent, answerEdits, and finalAnswer are required'
        });
    }

    if (typeof timeToFirstInput !== 'number' || typeof totalTimeSpent !== 'number' ||
        typeof answerEdits !== 'number') {
        return res.status(400).json({
            error: 'timeToFirstInput, totalTimeSpent, and answerEdits must be numbers'
        });
    }

    const attempt = {
        id: uuidv4(),
        questionId,
        studentId: req.user.id,
        timeToFirstInput,
        totalTimeSpent,
        answerEdits,
        finalAnswer,
        reasoningText: reasoningText || '',
        submittedAt: new Date().toISOString()
    };

    attempts.push(attempt);

    // Analyze cognitive behavior
    const analysis = analyzeCognitiveBehavior(attempt);

    res.status(201).json({
        attempt,
        cognitiveAnalysis: analysis
    });
});

/**
 * GET /api/attempts
 * Get all attempts for the logged-in student
 */
router.get('/', authenticateToken, requireStudent, (req, res) => {
    const userAttempts = attempts.filter(a => a.studentId === req.user.id);
    res.json(userAttempts);
});

/**
 * GET /api/attempts/:id
 * Get a specific attempt by ID
 */
router.get('/:id', authenticateToken, requireStudent, (req, res) => {
    const attempt = attempts.find(a => a.id === req.params.id && a.studentId === req.user.id);

    if (!attempt) {
        return res.status(404).json({ error: 'Attempt not found' });
    }

    const analysis = analyzeCognitiveBehavior(attempt);

    res.json({
        attempt,
        cognitiveAnalysis: analysis
    });
});

/**
 * GET /api/attempts/admin/all
 * Get all attempts (Admin only) - for monitoring purposes
 */
router.get('/admin/all', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    res.json(attempts);
});

/**
 * GET /api/attempts/admin/student/:studentId
 * Get all attempts for a specific student (Admin only)
 */
router.get('/admin/student/:studentId', authenticateToken, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }

    const studentAttempts = attempts.filter(a => a.studentId === req.params.studentId);
    res.json(studentAttempts);
});

module.exports = router;