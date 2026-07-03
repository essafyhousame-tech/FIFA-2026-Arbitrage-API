const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Arbitre = sequelize.define('Arbitre', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  nom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  prenom: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  nationalite: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  confederation: {
    type: DataTypes.ENUM('UEFA', 'CONMEBOL', 'CAF', 'AFC', 'CONCACAF', 'OFC'),
    allowNull: false,
    validate: {
      isIn: [['UEFA', 'CONMEBOL', 'CAF', 'AFC', 'CONCACAF', 'OFC']]
    }
  },
  categorie: {
    type: DataTypes.ENUM('Central', 'Assistant', '4e', 'VAR', 'AVAR'),
    allowNull: false,
    validate: {
      isIn: [['Central', 'Assistant', '4e', 'VAR', 'AVAR']]
    }
  },
  experience: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: true,
      min: 0
    }
  },
  statut: {
    type: DataTypes.ENUM('actif', 'suspendu', 'blessé', 'retraité'),
    allowNull: false,
    validate: {
      isIn: [['actif', 'suspendu', 'blessé', 'retraité']]
    }
  }
}, {
  tableName: 'arbitres',
  timestamps: true
});

module.exports = Arbitre;
