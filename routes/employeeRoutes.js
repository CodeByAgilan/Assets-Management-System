const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all employees (page)
router.get('/', isAuthenticated, employeeController.getAllEmployees);

// API routes
router.get('/api/all', isAuthenticated, employeeController.getEmployeesJSON);
router.get('/api/list', isAuthenticated, employeeController.getEmployeesJSON);
router.post('/api/create', isAuthenticated, isAdmin, employeeController.createEmployee);
router.put('/api/update/:id', isAuthenticated, isAdmin, employeeController.updateEmployee);
router.delete('/api/delete/:id', isAuthenticated, isAdmin, employeeController.deleteEmployee);

module.exports = router;
