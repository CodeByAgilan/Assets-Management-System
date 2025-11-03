const express = require('express');
const router = express.Router();
const returnController = require('../controllers/returnController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all returns (page) - Admin only
router.get('/', isAuthenticated, isAdmin, returnController.getAllReturns);

// API routes - Admin only
router.get('/api/list', isAuthenticated, isAdmin, returnController.getReturnsJSON);
router.post('/api/create', isAuthenticated, isAdmin, returnController.createReturn);
router.put('/api/update/:id', isAuthenticated, isAdmin, returnController.updateReturn);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, returnController.deleteReturn);

module.exports = router;
