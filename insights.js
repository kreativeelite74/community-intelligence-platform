const express = require('express');
const router = express.Router();
const db = require('../models');
const { Op } = require('sequelize');

// GET /api/insights
router.get('/', async (req, res) => {
    try {
        // Calculate average response time
        const completedQuestions = await db.Question.findAll({
            where: {
                status: 'completed',
                createdAt: {
                    [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
                }
            },
            attributes: ['createdAt', 'updatedAt']
        });

        let avgResponseTime = 0;
        if (completedQuestions.length > 0) {
            const totalTime = completedQuestions.reduce((sum, q) => {
                const responseTime = (new Date(q.updatedAt) - new Date(q.createdAt)) / 1000;
                return sum + responseTime;
            }, 0);

            avgResponseTime = totalTime / completedQuestions.length;
        }

        // Format response time
        const formatResponseTime = (seconds) => {
            if (seconds < 60) return `${Math.round(seconds)}s`;
            if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
            return `${Math.round(seconds / 3600)}h`;
        };

        // Calculate auto-resolved percentage
        const totalQuestions = await db.Question.count({
            where: {
                createdAt: {
                    [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
                }
            }
        });

        const autoPublished = await db.Question.count({
            where: {
                published: true,
                confidence: {
                    [Op.gte]: 80
                },
                createdAt: {
                    [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
            }
        });

        const autoResolvedPercent = totalQuestions > 0
            ? Math.round((autoPublished / totalQuestions) * 100)
            : 0;

        // Get knowledge base count
        const documentsCount = await db.KnowledgeDocument.count({
            where: { active: true }
        });

        // Calculate knowledge score (simplified)
        const knowledgeScore = Math.min(100, documentsCount * 2);

        res.json({
            avgResponseTime: formatResponseTime(avgResponseTime),
            autoResolvedPercent,
            knowledgeScore,
            documentsCount
        });
    } catch (error) {
        console.error('Error fetching insights:', error);
        res.status(500).json({ error: 'Failed to fetch insights' });
    }
});

module.exports = router;
