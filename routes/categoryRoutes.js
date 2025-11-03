const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all categories (page)
router.get('/', isAuthenticated, categoryController.getAllCategories);

// API routes
router.get('/api/list', isAuthenticated, categoryController.getCategoriesJSON);
router.post('/api/create', isAuthenticated, isAdmin, categoryController.createCategory);
router.put('/api/update/:id', isAuthenticated, isAdmin, categoryController.updateCategory);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, categoryController.deleteCategory);

module.exports = router;