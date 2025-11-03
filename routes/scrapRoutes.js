const express = require('express');
const router = express.Router();
const scrapController = require('../controllers/scrapController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all scraps (page) - Admin only
router.get('/', isAuthenticated, isAdmin, scrapController.getAllScraps);

// API routes - Admin only
router.get('/api/list', isAuthenticated, isAdmin, scrapController.getScrapsJSON);
router.post('/api/create', isAuthenticated, isAdmin, scrapController.createScrap);
router.put('/api/update/:id', isAuthenticated, isAdmin, scrapController.updateScrap);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, scrapController.deleteScrap);

module.exports = router;
