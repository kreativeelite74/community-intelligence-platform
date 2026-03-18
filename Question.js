module.exports = (sequelize, DataTypes) => {
    const Question = sequelize.define('Question', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        question: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        response: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        confidence: {
            type: DataTypes.FLOAT,
            allowNull: true,
            validate: {
                min: 0,
                max: 100
            }
        },
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'anonymous'
        },
        platform: {
            type: DataTypes.ENUM('discord', 'telegram', 'manual'),
            defaultValue: 'manual'
        },
        platformMessageId: {
            type: DataTypes.STRING,
            allowNull: true
        },
        platformUserId: {
            type: DataTypes.STRING,
            allowNull: true
        },
        status: {
            type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
            defaultValue: 'pending'
        },
        published: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        sources: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        metadata: {
            type: DataTypes.JSONB,
            allowNull: true
        }
    }, {
        timestamps: true,
        indexes: [
            { fields: ['status'] },
            { fields: ['platform'] },
            { fields: ['createdAt'] },
            { fields: ['confidence'] }
        ]
    });

    return Question;
};
