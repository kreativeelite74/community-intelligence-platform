const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL || {
    dialect: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'community_intel',
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.Question = require('./Question')(sequelize, Sequelize);
db.AutomationRule = require('./AutomationRule')(sequelize, Sequelize);
db.KnowledgeDocument = require('./KnowledgeDocument')(sequelize, Sequelize);
db.User = require('./User')(sequelize, Sequelize);
db.FAQ = require('./FAQ')(sequelize, Sequelize);
db.Guide = require('./Guide')(sequelize, Sequelize);

// Define associations
db.Question.hasMany(db.FAQ, { foreignKey: 'questionId' });
db.FAQ.belongsTo(db.Question, { foreignKey: 'questionId' });

db.Question.hasMany(db.Guide, { foreignKey: 'questionId' });
db.Guide.belongsTo(db.Question, { foreignKey: 'questionId' });

module.exports = db;
