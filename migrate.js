const db = require('../models');

async function migrate() {
    try {
        console.log('Running database migrations...');
        console.log('Environment:', process.env.NODE_ENV || 'development');

        await db.sequelize.authenticate();
        console.log('✓ Database connection established');

        // Sync all models
        await db.sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
        console.log('✓ Database schema synchronized');

        console.log('\n✅ Migration completed successfully!');
        console.log('\nNext steps:');
        console.log('1. Run: npm run db:seed');
        console.log('2. Start server: npm start');

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        console.error('\nTroubleshooting:');
        console.error('1. Verify DATABASE_URL in .env');
        console.error('2. Ensure PostgreSQL is running');
        console.error('3. Check database exists');
        process.exit(1);
    }
}

migrate();
