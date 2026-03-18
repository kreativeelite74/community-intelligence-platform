module.exports = (sequelize, DataTypes) => {
    const FAQ = sequelize.define('FAQ', {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        question: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        answer: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        category: {
            type: DataTypes.STRING,
            allowNull: true
        },
        order: {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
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
            { fields: ['active'] },
            { fields: ['category'] },
            { fields: ['order'] }
        ]
    });

    return FAQ;
};
