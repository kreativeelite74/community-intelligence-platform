const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

// POST /api/token/query
router.post('/query', async (req, res) => {
    try {
        const { query } = req.body;

        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }

        const response = await aiService.generateResponse(query);

        res.json({
            answer: response.answer,
            confidence: response.confidence,
            sources: response.sources
        });
    } catch (error) {
        console.error('Error processing token query:', error);
        res.status(500).json({ error: 'Failed to process query' });
    }
});

module.exports = router;
