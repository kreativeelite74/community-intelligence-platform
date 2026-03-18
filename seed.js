const db = require('../models');

async function seed() {
    try {
        console.log('Seeding database...');

        // Create default automation rules
        const defaultRules = [
            {
                name: 'Auto-reply: Staking',
                description: 'Automatically answers staking questions',
                type: 'auto_reply',
                enabled: true,
                priority: 10,
                config: {
                    keywords: ['staking', 'stake', 'validator'],
                    minConfidence: 80
                }
            },
            {
                name: 'FAQ Generator',
                description: 'Converts repeated questions to FAQs',
                type: 'faq_generator',
                enabled: true,
                priority: 5,
                config: {
                    repeatThreshold: 5
                }
            },
            {
                name: 'Low Confidence Alert',
                description: 'Flags responses below 70% confidence',
                type: 'low_confidence_alert',
                enabled: true,
                priority: 15,
                config: {
                    threshold: 70
                }
            },
            {
                name: 'Auto-publish High Confidence',
                description: 'Automatically publishes answers above 80% confidence',
                type: 'auto_publish',
                enabled: false,
                priority: 20,
                config: {
                    threshold: 80
                }
            }
        ];

        for (const rule of defaultRules) {
            await db.AutomationRule.findOrCreate({
                where: { name: rule.name },
                defaults: rule
            });
        }

        console.log('✓ Automation rules created');

        // Create sample knowledge documents
        const sampleDocs = [
            {
                title: 'Staking Overview',
                content: 'Staking allows token holders to lock their tokens to support network validation and earn rewards. Our platform offers 8-12% APY with a 7-day unbonding period. Minimum stake is 100 tokens.',
                type: 'documentation',
                active: true
            },
            {
                title: 'Token Supply',
                content: 'Total supply: 1,000,000,000 tokens. Circulating supply: 400,000,000. Distribution: 40% public sale, 20% team (4-year vesting), 20% ecosystem fund, 20% treasury.',
                type: 'tokenomics',
                active: true
            },
            {
                title: 'Governance Process',
                content: 'Token holders can propose and vote on protocol changes. Minimum 10,000 tokens required to create proposal. Voting period: 7 days. Quorum: 10% of circulating supply.',
                type: 'documentation',
                active: true
            }
        ];

        for (const doc of sampleDocs) {
            await db.KnowledgeDocument.findOrCreate({
                where: { title: doc.title },
                defaults: doc
            });
        }

        console.log('✓ Sample knowledge documents created');

        // Create default admin user (change password in production!)
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);

        await db.User.findOrCreate({
            where: { email: 'admin@example.com' },
            defaults: {
                email: 'admin@example.com',
                password: hashedPassword,
                role: 'admin',
                active: true
            }
        });

        console.log('✓ Default admin user created (email: admin@example.com, password: admin123)');
        console.log('⚠️  IMPORTANT: Change the admin password in production!');

        console.log('\n✅ Database seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

// Run seed
db.sequelize.sync()
    .then(() => seed())
    .catch(error => {
        console.error('Database connection failed:', error);
        process.exit(1);
    });
