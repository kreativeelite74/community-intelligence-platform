const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const db = require('./models');
const aiService = require('./services/aiService');
const discordBot = require('./services/discordBot');
const telegramBot = require('./services/telegramBot');

// Routes
const metricsRoutes = require('./routes/metrics');
const feedRoutes = require('./routes/feed');
const questionsRoutes = require('./routes/questions');
const automationRoutes = require('./routes/automation');
const insightsRoutes = require('./routes/insights');
const tokenRoutes = require('./routes/token');
const authRoutes = require('./routes/auth');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(helmet({
    contentSecurityPolicy: false // Adjust for your needs
}));
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Serve static files
app.use(express.static('public'));

// API Routes
app.use('/api/metrics', metricsRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/automation', automationRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/token', tokenRoutes);
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// WebSocket connection handling
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });

    socket.on('error', (error) => {
        console.error('Socket error:', error);
    });
});

// Make io available globally
app.set('io', io);

// AI Service - Process questions from queue
async function processQuestionQueue() {
    try {
        const pendingQuestions = await db.Question.findAll({
            where: { status: 'pending' },
            limit: 5
        });

        for (const question of pendingQuestions) {
            try {
                // Update status to processing
                await question.update({ status: 'processing' });

                // Generate AI response
                const aiResponse = await aiService.generateResponse(question.question);

                // Update question with response
                await question.update({
                    response: aiResponse.answer,
                    confidence: aiResponse.confidence,
                    status: 'completed',
                    sources: JSON.stringify(aiResponse.sources)
                });

                // Emit to all connected clients
                io.emit('aiResponse', {
                    questionId: question.id,
                    response: aiResponse.answer,
                    confidence: aiResponse.confidence
                });

                // Auto-publish if confidence is high and auto-publish is enabled
                if (aiResponse.confidence >= 80) {
                    const autoPublishRule = await db.AutomationRule.findOne({
                        where: { type: 'auto_publish', enabled: true }
                    });

                    if (autoPublishRule) {
                        await question.update({ published: true });
                        // Publish to Discord/Telegram
                        if (question.platform === 'discord') {
                            await discordBot.publishAnswer(question);
                        } else if (question.platform === 'telegram') {
                            await telegramBot.publishAnswer(question);
                        }
                    }
                }
            } catch (error) {
                console.error('Error processing question:', error);
                await question.update({ status: 'failed' });
            }
        }
    } catch (error) {
        console.error('Error in question queue:', error);
    }
}

// Process questions every 5 seconds
setInterval(processQuestionQueue, 5000);

// Initialize database and start server
const PORT = process.env.PORT || 3000;

db.sequelize.sync({ alter: process.env.NODE_ENV === 'development' })
    .then(() => {
        console.log('Database synchronized');

        // Initialize bots if configured
        if (process.env.DISCORD_BOT_TOKEN) {
            discordBot.initialize(io);
            console.log('Discord bot initialized');
        }

        if (process.env.TELEGRAM_BOT_TOKEN) {
            telegramBot.initialize(io);
            console.log('Telegram bot initialized');
        }

        // Start server
        server.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    })
    .catch((error) => {
        console.error('Unable to start server:', error);
        process.exit(1);
    });

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        console.log('HTTP server closed');
        db.sequelize.close();
        process.exit(0);
    });
});

module.exports = { app, io };
