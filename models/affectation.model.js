const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Affectation = sequelize.define('Affectation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  arbitreId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'arbitres',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  matchId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'matchs',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
  role: {
    type: DataTypes.ENUM('central', 'assistant', 'VAR', 'AVAR', '4e'),
    allowNull: false,
    validate: {
      isIn: [['central', 'assistant', 'VAR', 'AVAR', '4e']]
    }
  }
}, {
  tableName: 'affectations',
  timestamps: true,
  indexes: [
    {
      name: 'idx_affectations_arbitreId',
      fields: ['arbitreId']
    },
    {
      name: 'idx_affectations_matchId',
      fields: ['matchId']
    },
    {
      name: 'unique_affectation_role',
      unique: true,
      fields: ['arbitreId', 'matchId', 'role']
    }
  ]
});

module.exports = Affectation; 
