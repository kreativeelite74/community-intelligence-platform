const { Telegraf } = require('telegraf');
const db = require('../models');

class TelegramBot {
    constructor() {
        this.bot = null;
        this.io = null;
        this.initialized = false;
    }

    initialize(io) {
        if (!process.env.TELEGRAM_BOT_TOKEN) {
            console.log('Telegram bot token not configured, skipping initialization');
            return;
        }

        this.io = io;

        this.bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);

        this.bot.on('text', async (ctx) => {
            await this.handleMessage(ctx);
        });

        this.bot.catch((error) => {
            console.error('Telegram bot error:', error);
        });

        this.bot.launch()
            .then(() => {
                console.log('Telegram bot initialized');
                this.initialized = true;
            })
            .catch(error => {
                console.error('Failed to launch Telegram bot:', error);
            });

        // Enable graceful stop
        process.once('SIGINT', () => this.bot.stop('SIGINT'));
        process.once('SIGTERM', () => this.bot.stop('SIGTERM'));
    }

    async handleMessage(ctx) {
        try {
            const message = ctx.message.text;

            // Only process messages from configured chat
            if (process.env.TELEGRAM_CHAT_ID &&
                ctx.chat.id.toString() !== process.env.TELEGRAM_CHAT_ID) {
                return;
            }

            // Check if message is a question
            if (message.includes('?')) {
                const username = ctx.from.username || ctx.from.first_name || 'anonymous';

                // Create question in database
                const question = await db.Question.create({
                    question: message,
                    username: username,
                    platform: 'telegram',
                    platformMessageId: ctx.message.message_id.toString(),
                    platformUserId: ctx.from.id.toString(),
                    status: 'pending',
                    metadata: {
                        chatId: ctx.chat.id
                    }
                });

                // Emit to dashboard
                if (this.io) {
                    this.io.emit('newQuestion', {
                        id: question.id,
                        question: question.question,
                        username: question.username,
                        timestamp: question.createdAt,
                        platform: 'telegram'
                    });
                }

                // Acknowledge
                await ctx.reply('👀 Processing your question...', {
                    reply_to_message_id: ctx.message.message_id
                });
            }
        } catch (error) {
            console.error('Error handling Telegram message:', error);
        }
    }

    async publishAnswer(question) {
        if (!this.initialized || !question.metadata?.chatId) {
            return;
        }

        try {
            const chatId = question.metadata.chatId;
            const messageId = parseInt(question.platformMessageId);

            await this.bot.telegram.sendMessage(
                chatId,
                `🤖 *AI Answer* (${question.confidence}% confidence)\n\n${question.response}`,
                {
                    parse_mode: 'Markdown',
                    reply_to_message_id: messageId
                }
            );
        } catch (error) {
            console.error('Error publishing answer to Telegram:', error);
        }
    }

    async sendMessage(chatId, text) {
        if (!this.initialized) return;

        try {
            await this.bot.telegram.sendMessage(chatId, text);
        } catch (error) {
            console.error('Error sending Telegram message:', error);
        }
    }
}

module.exports = new TelegramBot();
