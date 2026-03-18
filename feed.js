const express = require('express');
const router = express.Router();
const db = require('../models');

// GET /api/feed
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const offset = parseInt(req.query.offset) || 0;

        const questions = await db.Question.findAll({
            order: [['createdAt', 'DESC']],
            limit,
            offset,
            attributes: [
                'id',
                'question',
                'response',
                'confidence',
                'username',
                'platform',
                'status',
                'createdAt'
            ]
        });

        const formatted = questions.map(q => ({
            id: q.id,
            question: q.question,
            response: q.response,
            confidence: q.confidence,
            username: q.username,
            platform: q.platform,
            timestamp: q.createdAt
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Error fetching feed:', error);
        res.status(500).json({ error: 'Failed to fetch feed' });
    }
});

module.exports = router;
