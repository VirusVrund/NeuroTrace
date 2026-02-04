const jwt = require('jsonwebtoken');

const SECRET_KEY = 'neurotrace_secret_key_2026';

/**
 * Middleware to verify JWT token
 * Extracts token from Authorization header and verifies it
 */
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Access token required' });
    }

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Invalid or expired token' });
        }

        req.user = user; // Attach user info to request
        next();
    });
};

/**
 * Middleware to check if user has admin role
 * Must be used after authenticateToken middleware
 */
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
    }
    next();
};

/**
 * Middleware to check if user has student role
 * Must be used after authenticateToken middleware
 */
const requireStudent = (req, res, next) => {
    if (req.user.role !== 'student') {
        return res.status(403).json({ error: 'Student access required' });
    }
    next();
};

module.exports = {
    authenticateToken,
    requireAdmin,
    requireStudent
};
