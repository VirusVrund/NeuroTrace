const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

// In-memory user store
const users = [];

// Register user
const registerUser = (req, res) => {
    const { username, password, role } = req.body;

    // Validation
    if (!username || !password || !role) {
        return res.status(400).json({ error: 'Username, password, and role are required' });
    }

    if (!['admin', 'student'].includes(role)) {
        return res.status(400).json({ error: 'Role must be either admin or student' });
    }

    // Check if user already exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }

    const user = {
        id: uuidv4(),
        username,
        password, // In production, this should be hashed
        role
    };
    users.push(user);

    res.status(201).json({
        id: user.id,
        username: user.username,
        role: user.role
    });
};

// Login user
const loginUser = (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
        { id: user.id, role: user.role },
        'neurotrace_secret_key_2026',
        { expiresIn: '24h' }
    );

    res.json({
        token,
        user: {
            id: user.id,
            username: user.username,
            role: user.role
        }
    });
};

// Register route
router.post('/register', registerUser);

// Login route
router.post('/login', loginUser);

module.exports = router;