const OpenAI = require('openai');
const db = require('../models');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

class AIService {
    async generateResponse(question) {
        try {
            // Retrieve relevant knowledge documents
            const knowledgeDocs = await this.getRelevantKnowledge(question);

            // Build context from knowledge base
            const context = knowledgeDocs.map(doc =>
                `[${doc.type}] ${doc.title}: ${doc.content.substring(0, 500)}`
            ).join('\n\n');

            // Create prompt
            const systemPrompt = `You are a helpful Web3 community assistant. Answer questions accurately based on the provided context. If you're not confident, say so. Keep answers concise and clear.

Context from knowledge base:
${context || 'No specific context available. Use general Web3 knowledge.'}`;

            const messages = [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: question }
            ];

            // Call OpenAI
            const response = await openai.chat.completions.create({
                model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
                messages: messages,
                max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 500,
                temperature: 0.7
            });

            const answer = response.choices[0].message.content;

            // Calculate confidence score (simplified - you can enhance this)
            const confidence = this.calculateConfidence(answer, knowledgeDocs, question);

            return {
                answer,
                confidence,
                sources: knowledgeDocs.map(doc => ({
                    type: doc.type,
                    title: doc.title
                }))
            };
        } catch (error) {
            console.error('Error generating AI response:', error);
            throw new Error('Failed to generate AI response');
        }
    }

    async getRelevantKnowledge(question) {
        try {
            // Simple keyword-based search (you can enhance with vector embeddings)
            const keywords = question.toLowerCase().split(' ')
                .filter(word => word.length > 3);

            if (keywords.length === 0) {
                return await db.KnowledgeDocument.findAll({
                    where: { active: true },
                    limit: 3,
                    order: [['createdAt', 'DESC']]
                });
            }

            // Search for documents containing keywords
            const { Op } = require('sequelize');
            const docs = await db.KnowledgeDocument.findAll({
                where: {
                    active: true,
                    [Op.or]: keywords.map(keyword => ({
                        [Op.or]: [
                            { content: { [Op.iLike]: `%${keyword}%` } },
                            { title: { [Op.iLike]: `%${keyword}%` } }
                        ]
                    }))
                },
                limit: 5
            });

            return docs;
        } catch (error) {
            console.error('Error retrieving knowledge:', error);
            return [];
        }
    }

    calculateConfidence(answer, knowledgeDocs, question) {
        let confidence = 50; // Base confidence

        // Increase confidence if we have relevant knowledge docs
        if (knowledgeDocs.length > 0) {
            confidence += 20;
        }

        // Increase confidence if answer is substantive
        if (answer.length > 100) {
            confidence += 10;
        }

        // Decrease confidence if answer contains uncertainty phrases
        const uncertaintyPhrases = [
            'i\'m not sure',
            'i don\'t know',
            'unclear',
            'maybe',
            'possibly',
            'not certain'
        ];

        const lowerAnswer = answer.toLowerCase();
        const hasUncertainty = uncertaintyPhrases.some(phrase =>
            lowerAnswer.includes(phrase)
        );

        if (hasUncertainty) {
            confidence -= 30;
        }

        // Increase confidence if answer cites specific sources
        if (answer.includes('according to') || answer.includes('based on')) {
            confidence += 10;
        }

        // Clamp between 0 and 100
        return Math.max(0, Math.min(100, confidence));
    }

    async analyzeSentiment(questions) {
        try {
            if (!questions || questions.length === 0) {
                return { score: 50, status: 'Neutral' };
            }

            const recentQuestions = questions.slice(0, 50);
            const text = recentQuestions.map(q => q.question).join(' ');

            // Simple sentiment analysis (you can use a dedicated library or API)
            const positiveWords = ['great', 'awesome', 'love', 'thanks', 'helpful', 'excellent'];
            const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'poor', 'confused', 'frustrated'];

            const lowerText = text.toLowerCase();
            const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
            const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;

            const total = positiveCount + negativeCount;
            let score = 50; // Neutral

            if (total > 0) {
                score = Math.round((positiveCount / total) * 100);
            }

            let status = 'Neutral';
            if (score >= 70) status = 'Positive';
            else if (score <= 30) status = 'Negative';

            return { score, status };
        } catch (error) {
            console.error('Error analyzing sentiment:', error);
            return { score: 50, status: 'Unknown' };
        }
    }
}

module.exports = new AIService();
