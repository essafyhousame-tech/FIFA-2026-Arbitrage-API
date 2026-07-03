const express = require('express');
const router = express.Router();
const affectationController = require('../controllers/affectation.controller');
const { validateIdParam, validateAffectation } = require('../middlewares/validate.middleware');

// Base CRUD endpoints
router.post('/', validateAffectation, affectationController.createAffectation);
router.get('/', affectationController.getAllAffectations);

// ID-based endpoints
router.get('/:id', validateIdParam, affectationController.getAffectationById);
router.put('/:id', [validateIdParam, validateAffectation], affectationController.updateAffectation);
router.delete('/:id', validateIdParam, affectationController.deleteAffectation);

module.exports = router;
