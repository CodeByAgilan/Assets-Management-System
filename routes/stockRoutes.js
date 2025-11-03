const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { isAuthenticated } = require('../controllers/authController');

// Get stock (page)
router.get('/', isAuthenticated, stockController.getStock);

// API routes
router.get('/api/list', isAuthenticated, stockController.getStockJSON);

module.exports = router;
