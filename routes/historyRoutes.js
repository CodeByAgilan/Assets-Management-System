const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all history (page)
router.get('/', isAuthenticated, historyController.getAllHistory);

// API routes
router.get('/api/list', isAuthenticated, historyController.getHistoryJSON);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, historyController.deleteHistory);

module.exports = router;
