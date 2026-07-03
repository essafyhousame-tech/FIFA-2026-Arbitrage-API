const express = require('express');
const router = express.Router();
const matchController = require('../controllers/match.controller');
const { validateIdParam, validateMatch } = require('../middlewares/validate.middleware');

// Base CRUD endpoints
router.post('/', validateMatch, matchController.createMatch);
router.get('/', matchController.getAllMatches);

// ID-based endpoints
router.get('/:id', validateIdParam, matchController.getMatchById);
router.put('/:id', [validateIdParam, validateMatch], matchController.updateMatch);
router.delete('/:id', validateIdParam, matchController.deleteMatch);

// Association endpoint (Matches -> Referees)
router.get('/:id/arbitres', validateIdParam, matchController.getMatchReferees);

module.exports = router;
