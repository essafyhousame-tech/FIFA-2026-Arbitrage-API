const express = require('express');
const router = express.Router();
const arbitreController = require('../controllers/arbitre.controller');
const { validateIdParam, validateArbitre } = require('../middlewares/validate.middleware');

// 1. Search endpoint (MUST be declared before /:id to prevent route shadowing)
router.get('/search', arbitreController.searchArbitres);

// 2. Base CRUD endpoints
router.post('/', validateArbitre, arbitreController.createArbitre);
router.get('/', arbitreController.getAllArbitres);

// 3. ID-based endpoints
router.get('/:id', validateIdParam, arbitreController.getArbitreById);
router.put('/:id', [validateIdParam, validateArbitre], arbitreController.updateArbitre);
router.delete('/:id', validateIdParam, arbitreController.deleteArbitre);

// 4. Association endpoint (Referees -> Matches)
router.get('/:id/matchs', validateIdParam, arbitreController.getArbitreMatchs);

module.exports = router;
