const { Arbitre, Match } = require('../models');
const { Op } = require('sequelize');

// Create a new Arbitre
exports.createArbitre = async (req, res, next) => {
  try {
    const { nom, prenom, nationalite, confederation, categorie, experience, statut } = req.body;
    
    const arbitre = await Arbitre.create({
      nom,
      prenom,
      nationalite,
      confederation,
      categorie,
      experience,
      statut
    });

    res.status(201).json(arbitre);
  } catch (error) {
    next(error);
  }
};

// Get all Arbitres (with pagination & statut filter)
exports.getAllArbitres = async (req, res, next) => {
  try {
    const { statut, page, limit } = req.query;
    
    // Pagination parameters
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const offset = (pageNum - 1) * limitNum;

    // Filtering conditions
    const where = {};
    if (statut) {
      where.statut = statut;
    }

    const { count, rows } = await Arbitre.findAndCountAll({
      where,
      limit: limitNum,
      offset,
      order: [['id', 'ASC']]
    });

    res.status(200).json({
      totalItems: count,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      itemsPerPage: limitNum,
      arbitres: rows
    });
  } catch (error) {
    next(error);
  }
};

// Search Arbitres (e.g. by confederation)
exports.searchArbitres = async (req, res, next) => {
  try {
    const { confederation } = req.query;
    
    if (!confederation) {
      return res.status(400).json({ error: "Query parameter 'confederation' is required for search." });
    }

    const arbitres = await Arbitre.findAll({
      where: {
        confederation: {
          [Op.eq]: confederation
        }
      },
      order: [['nom', 'ASC']]
    });

    res.status(200).json(arbitres);
  } catch (error) {
    next(error);
  }
};

// Get a single Arbitre by ID
exports.getArbitreById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const arbitre = await Arbitre.findByPk(id);

    if (!arbitre) {
      return res.status(404).json({ error: `Arbitre with ID ${id} not found.` });
    }

    res.status(200).json(arbitre);
  } catch (error) {
    next(error);
  }
};

// Update an Arbitre
exports.updateArbitre = async (req, res, next) => {
  try {
    const { id } = req.params;
    const arbitre = await Arbitre.findByPk(id);

    if (!arbitre) {
      return res.status(404).json({ error: `Arbitre with ID ${id} not found.` });
    }

    const { nom, prenom, nationalite, confederation, categorie, experience, statut } = req.body;
    
    await arbitre.update({
      nom: nom !== undefined ? nom : arbitre.nom,
      prenom: prenom !== undefined ? prenom : arbitre.prenom,
      nationalite: nationalite !== undefined ? nationalite : arbitre.nationalite,
      confederation: confederation !== undefined ? confederation : arbitre.confederation,
      categorie: categorie !== undefined ? categorie : arbitre.categorie,
      experience: experience !== undefined ? experience : arbitre.experience,
      statut: statut !== undefined ? statut : arbitre.statut
    });

    res.status(200).json(arbitre);
  } catch (error) {
    next(error);
  }
};

// Delete an Arbitre
exports.deleteArbitre = async (req, res, next) => {
  try {
    const { id } = req.params;
    const arbitre = await Arbitre.findByPk(id);

    if (!arbitre) {
      return res.status(404).json({ error: `Arbitre with ID ${id} not found.` });
    }

    await arbitre.destroy();
    res.status(200).json({ message: `Arbitre with ID ${id} was successfully deleted.` });
  } catch (error) {
    next(error);
  }
};

// Get matches assigned to an Arbitre (using Sequelize eager loading include)
exports.getArbitreMatchs = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Optimizing selection using attributes and include
    const arbitre = await Arbitre.findByPk(id, {
      attributes: ['id', 'nom', 'prenom', 'nationalite', 'confederation', 'categorie', 'statut'],
      include: [
        {
          model: Match,
          as: 'matchs',
          attributes: ['id', 'equipeDomicile', 'equipeExterieur', 'stade', 'villeHote', 'dateMatch', 'phase'],
          through: {
            attributes: ['role'] // Select only 'role' from intermediate table Affectation
          }
        }
      ]
    });

    if (!arbitre) {
      return res.status(404).json({ error: `Arbitre with ID ${id} not found.` });
    }

    res.status(200).json(arbitre);
  } catch (error) {
    next(error);
  }
};
