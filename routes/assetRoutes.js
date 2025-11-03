const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all assets (page)
router.get('/', isAuthenticated, assetController.getAllAssets);

// API routes
router.get('/api/all', isAuthenticated, assetController.getAssetsJSON);
router.get('/api/all-including-scrapped', isAuthenticated, assetController.getAllAssetsJSON);
router.get('/api/list', isAuthenticated, assetController.getAssetsJSON);
router.post('/api/create', isAuthenticated, isAdmin, assetController.createAsset);
router.put('/api/update/:id', isAuthenticated, isAdmin, assetController.updateAsset);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, assetController.deleteAsset);

module.exports = router;
