const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// In-memory question store
const questions = [];

/**
 * GET /api/questions
 * Get all questions (available to both admin and students)
 */
router.get('/', authenticateToken, (req, res) => {
    // For students, hide correct answers
    if (req.user.role === 'student') {
        const questionsForStudent = questions.map(q => ({
            id: q.id,
            title: q.title,
            type: q.type,
            options: q.options
        }));
        return res.json(questionsForStudent);
    }

    // Admins see everything
    res.json(questions);
});

/**
 * GET /api/questions/:id
 * Get a specific question by ID
 */
router.get('/:id', authenticateToken, (req, res) => {
    const question = questions.find(q => q.id === req.params.id);

    if (!question) {
        return res.status(404).json({ error: 'Question not found' });
    }

    // For students, hide correct answer and explanation
    if (req.user.role === 'student') {
        return res.json({
            id: question.id,
            title: question.title,
            type: question.type,
            options: question.options
        });
    }

    // Admins see everything
    res.json(question);
});

/**
 * POST /api/questions
 * Create a new question (Admin only)
 */
router.post('/', authenticateToken, requireAdmin, (req, res) => {
    const { title, type, options, correctAnswer, referenceExplanation } = req.body;

    // Validation
    if (!title || !type || !correctAnswer) {
        return res.status(400).json({
            error: 'Title, type, and correctAnswer are required'
        });
    }

    if (!['mcq', 'short-answer'].includes(type)) {
        return res.status(400).json({
            error: 'Type must be either "mcq" or "short-answer"'
        });
    }

    if (type === 'mcq' && (!options || !Array.isArray(options) || options.length < 2)) {
        return res.status(400).json({
            error: 'MCQ questions must have at least 2 options'
        });
    }

    const question = {
        id: uuidv4(),
        title,
        type,
        options: type === 'mcq' ? options : null,
        correctAnswer,
        referenceExplanation: referenceExplanation || '',
        createdAt: new Date().toISOString(),
        createdBy: req.user.id
    };

    questions.push(question);
    res.status(201).json(question);
});

/**
 * PUT /api/questions/:id
 * Update a question (Admin only)
 */
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
    const questionIndex = questions.findIndex(q => q.id === req.params.id);

    if (questionIndex === -1) {
        return res.status(404).json({ error: 'Question not found' });
    }

    const { title, type, options, correctAnswer, referenceExplanation } = req.body;

    const updatedQuestion = {
        ...questions[questionIndex],
        title: title || questions[questionIndex].title,
        type: type || questions[questionIndex].type,
        options: options || questions[questionIndex].options,
        correctAnswer: correctAnswer || questions[questionIndex].correctAnswer,
        referenceExplanation: referenceExplanation !== undefined ? referenceExplanation : questions[questionIndex].referenceExplanation,
        updatedAt: new Date().toISOString()
    };

    questions[questionIndex] = updatedQuestion;
    res.json(updatedQuestion);
});

/**
 * DELETE /api/questions/:id
 * Delete a question (Admin only)
 */
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
    const questionIndex = questions.findIndex(q => q.id === req.params.id);

    if (questionIndex === -1) {
        return res.status(404).json({ error: 'Question not found' });
    }

    questions.splice(questionIndex, 1);
    res.json({ message: 'Question deleted successfully' });
});

module.exports = router;