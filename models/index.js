const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');

const Arbitre = require('./arbitre.model');
const Match = require('./match.model');
const Affectation = require('./affectation.model');

Arbitre.hasMany(Affectation, { 
  foreignKey: 'arbitreId', 
  onDelete: 'CASCADE', 
  onUpdate: 'CASCADE',
  as: 'affectations'
});
Affectation.belongsTo(Arbitre, { 
  foreignKey: 'arbitreId', 
  as: 'arbitre' 
});
Match.hasMany(Affectation, { 
  foreignKey: 'matchId', 
  onDelete: 'CASCADE', 
  onUpdate: 'CASCADE',
  as: 'affectations'
});
Affectation.belongsTo(Match, { 
  foreignKey: 'matchId', 
  as: 'match' 
});
Arbitre.belongsToMany(Match, { 
  through: Affectation, 
  foreignKey: 'arbitreId', 
  otherKey: 'matchId', 
  as: 'matchs' 
});
Match.belongsToMany(Arbitre, { 
  through: Affectation, 
  foreignKey: 'matchId', 
  otherKey: 'arbitreId', 
  as: 'arbitres' 
});

const db = {
  sequelize,
  Sequelize,
  Arbitre,
  Match,
  Affectation
};
module.exports = db;
