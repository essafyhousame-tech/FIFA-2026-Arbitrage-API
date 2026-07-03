const { Match, Arbitre } = require('../models');
const { Op } = require('sequelize');

// Create a new Match
exports.createMatch = async (req, res, next) => {
  try {
    const { equipeDomicile, equipeExterieur, stade, villeHote, dateMatch, phase } = req.body;
    
    const match = await Match.create({
      equipeDomicile,
      equipeExterieur,
      stade,
      villeHote,
      dateMatch,
      phase
    });

    res.status(201).json(match);
  } catch (error) {
    next(error);
  }
};

// Get all Matches (with pagination, phase filter, and villeHote filter)
exports.getAllMatches = async (req, res, next) => {
  try {
    const { phase, ville, page, limit } = req.query;

    // Pagination parameters
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;

    // Filtering conditions
    const where = {};
    if (phase) {
      where.phase = phase;
    }
    if (ville) {
      // Perform case-insensitive comparison using ILIKE or standard query if database is configured
      where.villeHote = {
        [Op.iLike]: `%${ville}%`
      };
    }

    const { count, rows } = await Match.findAndCountAll({
      where,
      limit: limitNum,
      offset,
      order: [['dateMatch', 'ASC']] // Order matches chronologically (uses indexed field dateMatch)
    });

    res.status(200).json({
      totalItems: count,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      itemsPerPage: limitNum,
      matchs: rows
    });
  } catch (error) {
    next(error);
  }
};

// Get a single Match by ID
exports.getMatchById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const match = await Match.findByPk(id);

    if (!match) {
      return res.status(404).json({ error: `Match with ID ${id} not found.` });
    }

    res.status(200).json(match);
  } catch (error) {
    next(error);
  }
};

// Update a Match
exports.updateMatch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const match = await Match.findByPk(id);

    if (!match) {
      return res.status(404).json({ error: `Match with ID ${id} not found.` });
    }

    const { equipeDomicile, equipeExterieur, stade, villeHote, dateMatch, phase } = req.body;

    await match.update({
      equipeDomicile: equipeDomicile !== undefined ? equipeDomicile : match.equipeDomicile,
      equipeExterieur: equipeExterieur !== undefined ? equipeExterieur : match.equipeExterieur,
      stade: stade !== undefined ? stade : match.stade,
      villeHote: villeHote !== undefined ? villeHote : match.villeHote,
      dateMatch: dateMatch !== undefined ? dateMatch : match.dateMatch,
      phase: phase !== undefined ? phase : match.phase
    });

    res.status(200).json(match);
  } catch (error) {
    next(error);
  }
};

// Delete a Match
exports.deleteMatch = async (req, res, next) => {
  try {
    const { id } = req.params;
    const match = await Match.findByPk(id);

    if (!match) {
      return res.status(404).json({ error: `Match with ID ${id} not found.` });
    }

    await match.destroy();
    res.status(200).json({ message: `Match with ID ${id} was successfully deleted.` });
  } catch (error) {
    next(error);
  }
};

// Get referees assigned to a Match (using Sequelize eager loading include)
exports.getMatchReferees = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Optimizing selection using attributes and include
    const match = await Match.findByPk(id, {
      attributes: ['id', 'equipeDomicile', 'equipeExterieur', 'stade', 'villeHote', 'dateMatch', 'phase'],
      include: [
        {
          model: Arbitre,
          as: 'arbitres',
          attributes: ['id', 'nom', 'prenom', 'nationalite', 'confederation', 'categorie', 'statut'],
          through: {
            attributes: ['role'] // Select only 'role' from intermediate table Affectation
          }
        }
      ]
    });

    if (!match) {
      return res.status(404).json({ error: `Match with ID ${id} not found.` });
    }

    res.status(200).json(match);
  } catch (error) {
    next(error);
  }
};
