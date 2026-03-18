const express = require('express');
const router = express.Router();
const db = require('../models');

// GET /api/automation/rules
router.get('/rules', async (req, res) => {
    try {
        const rules = await db.AutomationRule.findAll({
            order: [['priority', 'DESC'], ['createdAt', 'ASC']]
        });

        res.json(rules);
    } catch (error) {
        console.error('Error fetching automation rules:', error);
        res.status(500).json({ error: 'Failed to fetch automation rules' });
    }
});

// PUT /api/automation/rules/:id
router.put('/rules/:id', async (req, res) => {
    try {
        const { enabled } = req.body;
        const rule = await db.AutomationRule.findByPk(req.params.id);

        if (!rule) {
            return res.status(404).json({ error: 'Rule not found' });
        }

        await rule.update({ enabled });

        res.json({ success: true, rule });
    } catch (error) {
        console.error('Error updating automation rule:', error);
        res.status(500).json({ error: 'Failed to update automation rule' });
    }
});

// POST /api/automation/rules
router.post('/rules', async (req, res) => {
    try {
        const { name, description, type, config, priority } = req.body;

        const rule = await db.AutomationRule.create({
            name,
            description,
            type,
            config,
            priority: priority || 0,
            enabled: true
        });

        res.json({ success: true, rule });
    } catch (error) {
        console.error('Error creating automation rule:', error);
        res.status(500).json({ error: 'Failed to create automation rule' });
    }
});

// DELETE /api/automation/rules/:id
router.delete('/rules/:id', async (req, res) => {
    try {
        const rule = await db.AutomationRule.findByPk(req.params.id);

        if (!rule) {
            return res.status(404).json({ error: 'Rule not found' });
        }

        await rule.destroy();

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting automation rule:', error);
        res.status(500).json({ error: 'Failed to delete automation rule' });
    }
});

module.exports = router;
