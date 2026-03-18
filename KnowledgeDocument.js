module.exports = (sequelize, DataTypes) => {
    const KnowledgeDocument = sequelize.define('KnowledgeDocument', {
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
        type: {
            type: DataTypes.ENUM('whitepaper', 'documentation', 'tokenomics', 'faq', 'guide', 'other'),
            defaultValue: 'other'
        },
        source: {
            type: DataTypes.STRING,
            allowNull: true,
            comment: 'URL or file path'
        },
        embedding: {
            type: DataTypes.ARRAY(DataTypes.FLOAT),
            allowNull: true,
            comment: 'Vector embedding for semantic search'
        },
        metadata: {
            type: DataTypes.JSONB,
            allowNull: true
        },
        active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
        }
    }, {
        timestamps: true,
        indexes: [
            { fields: ['type'] },
            { fields: ['active'] }
        ]
    });

    return KnowledgeDocument;
};
