module.exports = (sequelize, DataTypes) => {
    const Guide = sequelize.define('Guide', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        steps: {
            type: DataTypes.JSONB,
            allowNull: true,
            comment: 'Array of step objects'
        },
        category: {
            type: DataTypes.STRING,
            allowNull: true
        },
        published: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        questionId: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: 'Questions',
                key: 'id'
            }
        }
    }, {
        timestamps: true,
        indexes: [
            { fields: ['published'] },
            { fields: ['category'] }
        ]
    });

    return Guide;
};
