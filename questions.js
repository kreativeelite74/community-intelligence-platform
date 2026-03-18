const express = require('express');
const router = express.Router();
const db = require('../models');
const discordBot = require('../services/discordBot');
const telegramBot = require('../services/telegramBot');

// POST /api/questions/:id/approve
router.post('/:id/approve', async (req, res) => {
    try {
        const question = await db.Question.findByPk(req.params.id);
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }

        await question.update({ published: true });

        // Publish to platform
        if (question.platform === 'discord') {
            await discordBot.publishAnswer(question);
        } else if (question.platform === 'telegram') {
            await telegramBot.publishAnswer(question);
        }

        res.json({ success: true });
    } catch (error) {
        console.error('Error approving response:', error);
        res.status(500).json({ error: 'Failed to approve response' });
    }
});

// PUT /api/questions/:id/edit
router.put('/:id/edit', async (req, res) => {
    try {
        const { response } = req.body;
        const question = await db.Question.findByPk(req.params.id);

        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }

        await question.update({ response });

        res.json({ success: true, question });
    } catch (error) {
        console.error('Error editing response:', error);
        res.status(500).json({ error: 'Failed to edit response' });
    }
});

// POST /api/questions/:id/pin-faq
router.post('/:id/pin-faq', async (req, res) => {
    try {
        const question = await db.Question.findByPk(req.params.id);
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }

        // Create FAQ entry
        const faq = await db.FAQ.create({
            question: question.question,
            answer: question.response,
            questionId: question.id,
            active: true
        });

        res.json({ success: true, faq });
    } catch (error) {
        console.error('Error pinning FAQ:', error);
        res.status(500).json({ error: 'Failed to pin FAQ' });
    }
});

// POST /api/questions/:id/create-guide
router.post('/:id/create-guide', async (req, res) => {
    try {
        const question = await db.Question.findByPk(req.params.id);
        if (!question) {
            return res.status(404).json({ error: 'Question not found' });
        }

        // Create guide from question/answer
        const guide = await db.Guide.create({
            title: question.question,
            content: question.response,
            questionId: question.id,
            published: false
        });

        res.json({ success: true, guide });
    } catch (error) {
        console.error('Error creating guide:', error);
        res.status(500).json({ error: 'Failed to create guide' });
    }
});

module.exports = router;
