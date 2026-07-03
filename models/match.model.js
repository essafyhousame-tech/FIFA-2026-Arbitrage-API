const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Match = sequelize.define('Match', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  equipeDomicile: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  equipeExterieur: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  stade: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  villeHote: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  dateMatch: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true
    }
  },
  phase: {
    type: DataTypes.ENUM('Groupes', '8e', '4e', 'demi', 'finale'),
    allowNull: false,
    validate: {
      isIn: [['Groupes', '8e', '4e', 'demi', 'finale']]
    }
  }
}, {
  tableName: 'matchs',
  timestamps: true,
  indexes: [
    {
      name: 'idx_matchs_dateMatch',
      fields: ['dateMatch']
    }
  ]
});

module.exports = Match;
