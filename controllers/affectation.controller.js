const { Affectation, Arbitre, Match } = require('../models');

// Create a new Affectation
exports.createAffectation = async (req, res, next) => {
  try {
    const { arbitreId, matchId, role } = req.body;

    // Check composite index uniqueness manually to prevent database throw or handle it
    const existingAffectation = await Affectation.findOne({
      where: { arbitreId, matchId, role }
    });

    if (existingAffectation) {
      return res.status(409).json({
        error: 'Conflict',
        message: 'This referee is already assigned to this match with this role.'
      });
    }

    const affectation = await Affectation.create({
      arbitreId,
      matchId,
      role
    });

    res.status(201).json(affectation);
  } catch (error) {
    next(error);
  }
};

// Get all Affectations (with pagination)
exports.getAllAffectations = async (req, res, next) => {
  try {
    const { page, limit } = req.query;

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { count, rows } = await Affectation.findAndCountAll({
      limit: limitNum,
      offset,
      order: [['id', 'ASC']],
      include: [
        {
          model: Arbitre,
          as: 'arbitre',
          attributes: ['id', 'nom', 'prenom', 'nationalite', 'confederation']
        },
        {
          model: Match,
          as: 'match',
          attributes: ['id', 'equipeDomicile', 'equipeExterieur', 'dateMatch', 'phase']
        }
      ]
    });

    res.status(200).json({
      totalItems: count,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      itemsPerPage: limitNum,
      affectations: rows
    });
  } catch (error) {
    next(error);
  }
};

// Get a single Affectation by ID
exports.getAffectationById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const affectation = await Affectation.findByPk(id, {
      include: [
        {
          model: Arbitre,
          as: 'arbitre',
          attributes: ['id', 'nom', 'prenom', 'nationalite', 'confederation', 'categorie']
        },
        {
          model: Match,
          as: 'match',
          attributes: ['id', 'equipeDomicile', 'equipeExterieur', 'stade', 'villeHote', 'dateMatch', 'phase']
        }
      ]
    });

    if (!affectation) {
      return res.status(404).json({ error: `Affectation with ID ${id} not found.` });
    }

    res.status(200).json(affectation);
  } catch (error) {
    next(error);
  }
};

// Update an Affectation
exports.updateAffectation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const affectation = await Affectation.findByPk(id);

    if (!affectation) {
      return res.status(404).json({ error: `Affectation with ID ${id} not found.` });
    }

    const { arbitreId, matchId, role } = req.body;

    const newArbitreId = arbitreId !== undefined ? arbitreId : affectation.arbitreId;
    const newMatchId = matchId !== undefined ? matchId : affectation.matchId;
    const newRole = role !== undefined ? role : affectation.role;

    // Verify composite constraint for the updated fields
    if (
      newArbitreId !== affectation.arbitreId ||
      newMatchId !== affectation.matchId ||
      newRole !== affectation.role
    ) {
      const existingAffectation = await Affectation.findOne({
        where: {
          arbitreId: newArbitreId,
          matchId: newMatchId,
          role: newRole
        }
      });

      if (existingAffectation && existingAffectation.id !== affectation.id) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'An affectation with this referee, match, and role already exists.'
        });
      }
    }

    await affectation.update({
      arbitreId: newArbitreId,
      matchId: newMatchId,
      role: newRole
    });

    res.status(200).json(affectation);
  } catch (error) {
    next(error);
  }
};

// Delete an Affectation
exports.deleteAffectation = async (req, res, next) => {
  try {
    const { id } = req.params;
    const affectation = await Affectation.findByPk(id);

    if (!affectation) {
      return res.status(404).json({ error: `Affectation with ID ${id} not found.` });
    }

    await affectation.destroy();
    res.status(200).json({ message: `Affectation with ID ${id} was successfully deleted.` });
  } catch (error) {
    next(error);
  }
};

// Get global statistics (total number of referees, matches, and assignments)
exports.getGlobalStats = async (req, res, next) => {
  try {
    const [totalArbitres, totalMatchs, totalAffectations] = await Promise.all([
      Arbitre.count(),
      Match.count(),
      Affectation.count()
    ]);

    res.status(200).json({
      totalArbitres,
      totalMatchs,
      totalAffectations
    });
  } catch (error) {
    next(error);
  }
};
