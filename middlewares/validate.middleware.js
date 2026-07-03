const { Arbitre, Match } = require('../models');

// Utility to check if a value is a valid integer
const isInteger = (val) => {
  if (typeof val === 'number') return Number.isInteger(val);
  if (typeof val === 'string') return /^\d+$/.test(val);
  return false;
};

// Middleware to validate route parameter :id
const validateIdParam = (req, res, next) => {
  const { id } = req.params;
  if (!isInteger(id)) {
    return res.status(400).json({
      error: `Validation Error: Invalid ID parameter. Expected an integer, received '${id}'.`
    });
  }
  next();
};

// Middleware to validate Arbitre body
const validateArbitre = (req, res, next) => {
  const { nom, prenom, nationalite, confederation, categorie, experience, statut } = req.body;
  const errors = [];

  // For POST requests, verify all required fields. For PUT, we only check fields that are provided.
  const isPut = req.method === 'PUT';

  if (!isPut || nom !== undefined) {
    if (!nom || typeof nom !== 'string' || nom.trim() === '') {
      errors.push("Field 'nom' is required and must be a non-empty string.");
    }
  }

  if (!isPut || prenom !== undefined) {
    if (!prenom || typeof prenom !== 'string' || prenom.trim() === '') {
      errors.push("Field 'prenom' is required and must be a non-empty string.");
    }
  }

  if (!isPut || nationalite !== undefined) {
    if (!nationalite || typeof nationalite !== 'string' || nationalite.trim() === '') {
      errors.push("Field 'nationalite' is required and must be a non-empty string.");
    }
  }

  const allowedConfederations = ['UEFA', 'CONMEBOL', 'CAF', 'AFC', 'CONCACAF', 'OFC'];
  if (!isPut || confederation !== undefined) {
    if (!confederation || !allowedConfederations.includes(confederation)) {
      errors.push(`Field 'confederation' is required and must be one of: ${allowedConfederations.join(', ')}.`);
    }
  }

  const allowedCategories = ['Central', 'Assistant', '4e', 'VAR', 'AVAR'];
  if (!isPut || categorie !== undefined) {
    if (!categorie || !allowedCategories.includes(categorie)) {
      errors.push(`Field 'categorie' is required and must be one of: ${allowedCategories.join(', ')}.`);
    }
  }

  if (!isPut || experience !== undefined) {
    if (experience === undefined || experience === null || !isInteger(experience) || Number(experience) < 0) {
      errors.push("Field 'experience' is required and must be a non-negative integer.");
    }
  }

  const allowedStatuts = ['actif', 'suspendu', 'blessé', 'retraité'];
  if (!isPut || statut !== undefined) {
    if (!statut || !allowedStatuts.includes(statut)) {
      errors.push(`Field 'statut' is required and must be one of: ${allowedStatuts.join(', ')}.`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  next();
};

// Middleware to validate Match body
const validateMatch = (req, res, next) => {
  const { equipeDomicile, equipeExterieur, stade, villeHote, dateMatch, phase } = req.body;
  const errors = [];
  const isPut = req.method === 'PUT';

  if (!isPut || equipeDomicile !== undefined) {
    if (!equipeDomicile || typeof equipeDomicile !== 'string' || equipeDomicile.trim() === '') {
      errors.push("Field 'equipeDomicile' is required and must be a non-empty string.");
    }
  }

  if (!isPut || equipeExterieur !== undefined) {
    if (!equipeExterieur || typeof equipeExterieur !== 'string' || equipeExterieur.trim() === '') {
      errors.push("Field 'equipeExterieur' is required and must be a non-empty string.");
    }
  }

  if (!isPut || stade !== undefined) {
    if (!stade || typeof stade !== 'string' || stade.trim() === '') {
      errors.push("Field 'stade' is required and must be a non-empty string.");
    }
  }

  if (!isPut || villeHote !== undefined) {
    if (!villeHote || typeof villeHote !== 'string' || villeHote.trim() === '') {
      errors.push("Field 'villeHote' is required and must be a non-empty string.");
    }
  }

  if (!isPut || dateMatch !== undefined) {
    if (!dateMatch || isNaN(Date.parse(dateMatch))) {
      errors.push("Field 'dateMatch' is required and must be a valid date string.");
    }
  }

  const allowedPhases = ['Groupes', '8e', '4e', 'demi', 'finale'];
  if (!isPut || phase !== undefined) {
    if (!phase || !allowedPhases.includes(phase)) {
      errors.push(`Field 'phase' is required and must be one of: ${allowedPhases.join(', ')}.`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  next();
};

// Middleware to validate Affectation body (including DB FK presence verification)
const validateAffectation = async (req, res, next) => {
  const { arbitreId, matchId, role } = req.body;
  const errors = [];
  const isPut = req.method === 'PUT';

  if (!isPut || arbitreId !== undefined) {
    if (arbitreId === undefined || arbitreId === null || !isInteger(arbitreId)) {
      errors.push("Field 'arbitreId' is required and must be an integer.");
    }
  }

  if (!isPut || matchId !== undefined) {
    if (matchId === undefined || matchId === null || !isInteger(matchId)) {
      errors.push("Field 'matchId' is required and must be an integer.");
    }
  }

  const allowedRoles = ['central', 'assistant', 'VAR', 'AVAR', '4e'];
  if (!isPut || role !== undefined) {
    if (!role || !allowedRoles.includes(role)) {
      errors.push(`Field 'role' is required and must be one of: ${allowedRoles.join(', ')}.`);
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation Error', details: errors });
  }

  // FK check: Verify that referenced Arbitre and Match exist in the database
  try {
    if (arbitreId !== undefined) {
      const arbitreExists = await Arbitre.findByPk(arbitreId);
      if (!arbitreExists) {
        return res.status(400).json({
          error: 'Validation Error',
          details: [`ForeignKey constraint failed: Arbitre with ID ${arbitreId} does not exist.`]
        });
      }
    }

    if (matchId !== undefined) {
      const matchExists = await Match.findByPk(matchId);
      if (!matchExists) {
        return res.status(400).json({
          error: 'Validation Error',
          details: [`ForeignKey constraint failed: Match with ID ${matchId} does not exist.`]
        });
      }
    }
  } catch (error) {
    return next(error);
  }

  next();
};

module.exports = {
  validateIdParam,
  validateArbitre,
  validateMatch,
  validateAffectation
};
