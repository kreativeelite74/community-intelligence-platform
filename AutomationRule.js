module.exports = (sequelize, DataTypes) => {
    const AutomationRule = sequelize.define('AutomationRule', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        type: {
            type: DataTypes.ENUM(
                'auto_reply',
                'auto_publish',
                'faq_generator',
                'low_confidence_alert',
                'duplicate_detector'
            ),
            allowNull: false
        },
        enabled: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        },
        config: {
            type: DataTypes.JSONB,
            allowNull: true,
            comment: 'Rule-specific configuration (e.g., confidence threshold, keywords)'
        },
        priority: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
            comment: 'Higher priority rules execute first'
        }
    }, {
        timestamps: true,
        indexes: [
            { fields: ['type'] },
            { fields: ['enabled'] },
            { fields: ['priority'] }
        ]
    });

    return AutomationRule;
};
