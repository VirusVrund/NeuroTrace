const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
const authRoutes = require('./routes/auth');
const questionRoutes = require('./routes/questions');
const attemptRoutes = require('./routes/attempts');

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'NeuroTrace API - Phase 1',
        version: '1.0.0',
        description: 'AI-Driven Cognitive Learning Analytics Platform',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            questions: {
                list: 'GET /api/questions',
                get: 'GET /api/questions/:id',
                create: 'POST /api/questions (Admin only)',
                update: 'PUT /api/questions/:id (Admin only)',
                delete: 'DELETE /api/questions/:id (Admin only)'
            },
            attempts: {
                submit: 'POST /api/attempts (Student only)',
                list: 'GET /api/attempts (Student only)',
                get: 'GET /api/attempts/:id (Student only)',
                adminAll: 'GET /api/attempts/admin/all (Admin only)',
                adminStudent: 'GET /api/attempts/admin/student/:studentId (Admin only)'
            }
        }
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/attempts', attemptRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

app.listen(port, () => {
    console.log('='.repeat(50));
    console.log('🚀 NeuroTrace Backend Server Started');
    console.log('='.repeat(50));
    console.log(`📍 Server running at http://localhost:${port}`);
    console.log(`📅 Started at: ${new Date().toISOString()}`);
    console.log('='.repeat(50));
    console.log('\n📚 Available Endpoints:');
    console.log('  • POST /api/auth/register - Register a new user');
    console.log('  • POST /api/auth/login - Login and get JWT token');
    console.log('  • GET  /api/questions - List all questions');
    console.log('  • POST /api/questions - Create question (Admin)');
    console.log('  • POST /api/attempts - Submit attempt (Student)');
    console.log('  • GET  /api/attempts - Get your attempts (Student)');
    console.log('\n💡 Use Postman to test the APIs');
    console.log('='.repeat(50) + '\n');
});

