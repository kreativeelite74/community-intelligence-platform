const express = require('express');
const router = express.Router();
const db = require('../models');
const { Op } = require('sequelize');

// GET /api/metrics
router.get('/', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Questions answered today
        const questionsToday = await db.Question.count({
            where: {
                status: 'completed',
                createdAt: {
                    [Op.gte]: today
                }
            }
        });

        // Questions answered yesterday
        const questionsYesterday = await db.Question.count({
            where: {
                status: 'completed',
                createdAt: {
                    [Op.gte]: yesterday,
                    [Op.lt]: today
                }
            }
        });

        // Calculate percentage change
        const percentageChange = questionsYesterday > 0
            ? Math.round(((questionsToday - questionsYesterday) / questionsYesterday) * 100)
            : 0;

        // Get recent questions for sentiment analysis
        const recentQuestions = await db.Question.findAll({
            where: {
                createdAt: {
                    [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                }
            },
            order: [['createdAt', 'DESC']],
            limit: 100
        });

        // Simple sentiment calculation
        const aiService = require('../services/aiService');
        const sentiment = await aiService.analyzeSentiment(recentQuestions);

        // Find most repeated question
        const questionCounts = {};
        recentQuestions.forEach(q => {
            const normalized = q.question.toLowerCase().trim();
            questionCounts[normalized] = (questionCounts[normalized] || 0) + 1;
        });

        const topQuestion = Object.entries(questionCounts)
            .sort((a, b) => b[1] - a[1])[0];

        res.json({
            questionsAnswered: questionsToday,
            percentageChange,
            sentimentScore: sentiment.score,
            sentimentStatus: sentiment.status,
            topQuestion: topQuestion ? {
                text: topQuestion[0],
                count: topQuestion[1]
            } : null
        });
    } catch (error) {
        console.error('Error fetching metrics:', error);
        res.status(500).json({ error: 'Failed to fetch metrics' });
    }
});

module.exports = router;
