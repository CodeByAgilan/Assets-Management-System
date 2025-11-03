const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all issues (page) - Admin only
router.get('/', isAuthenticated, isAdmin, issueController.getAllIssues);

// API routes - Admin only
router.get('/api/list', isAuthenticated, isAdmin, issueController.getIssuesJSON);
router.post('/api/create', isAuthenticated, isAdmin, issueController.createIssue);
router.put('/api/update/:id', isAuthenticated, isAdmin, issueController.updateIssue);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, issueController.deleteIssue);

module.exports = router;
