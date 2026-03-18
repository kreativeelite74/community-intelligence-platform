const { Client, GatewayIntentBits } = require('discord.js');
const db = require('../models');

class DiscordBot {
    constructor() {
        this.client = null;
        this.io = null;
        this.initialized = false;
    }

    initialize(io) {
        if (!process.env.DISCORD_BOT_TOKEN) {
            console.log('Discord bot token not configured, skipping initialization');
            return;
        }

        this.io = io;

        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent
            ]
        });

        this.client.on('ready', () => {
            console.log(`Discord bot logged in as ${this.client.user.tag}`);
            this.initialized = true;
        });

        this.client.on('messageCreate', async (message) => {
            await this.handleMessage(message);
        });

        this.client.on('error', (error) => {
            console.error('Discord bot error:', error);
        });

        this.client.login(process.env.DISCORD_BOT_TOKEN)
            .catch(error => {
                console.error('Failed to login to Discord:', error);
            });
    }

    async handleMessage(message) {
        // Ignore bot messages
        if (message.author.bot) return;

        // Only process messages from configured channel
        if (process.env.DISCORD_CHANNEL_ID &&
            message.channel.id !== process.env.DISCORD_CHANNEL_ID) {
            return;
        }

        try {
            // Check if message is a question (contains ?)
            if (message.content.includes('?')) {
                // Create question in database
                const question = await db.Question.create({
                    question: message.content,
                    username: message.author.username,
                    platform: 'discord',
                    platformMessageId: message.id,
                    platformUserId: message.author.id,
                    status: 'pending'
                });

                // Emit to dashboard
                if (this.io) {
                    this.io.emit('newQuestion', {
                        id: question.id,
                        question: question.question,
                        username: question.username,
                        timestamp: question.createdAt,
                        platform: 'discord'
                    });
                }

                // React to acknowledge
                await message.react('👀');
            }
        } catch (error) {
            console.error('Error handling Discord message:', error);
        }
    }

    async publishAnswer(question) {
        if (!this.initialized || !question.platformMessageId) {
            return;
        }

        try {
            const channelId = process.env.DISCORD_CHANNEL_ID;
            if (!channelId) return;

            const channel = await this.client.channels.fetch(channelId);
            if (!channel) return;

            // Reply to the original message
            const originalMessage = await channel.messages.fetch(question.platformMessageId);
            if (originalMessage) {
                await originalMessage.reply({
                    content: `**AI Answer** (${question.confidence}% confidence)\n\n${question.response}`,
                    allowedMentions: { repliedUser: true }
                });
            }
        } catch (error) {
            console.error('Error publishing answer to Discord:', error);
        }
    }

    async sendMessage(channelId, content) {
        if (!this.initialized) return;

        try {
            const channel = await this.client.channels.fetch(channelId);
            if (channel) {
                await channel.send(content);
            }
        } catch (error) {
            console.error('Error sending Discord message:', error);
        }
    }
}

module.exports = new DiscordBot();
