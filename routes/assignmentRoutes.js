const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { isAuthenticated, isAdmin } = require('../controllers/authController');

// Get all assignments page
router.get('/', isAuthenticated, assignmentController.getAllAssignments);

// Get assignments JSON (for DataTables)
router.get('/api/all', isAuthenticated, assignmentController.getAssignmentsJSON);

// Get assignments by employee
router.get('/api/employee/:employeeId', isAuthenticated, assignmentController.getAssignmentsByEmployee);

// Get detailed employee assignment info
router.get('/api/employee/:employeeId/details', isAuthenticated, assignmentController.getEmployeeAssignmentDetails);

// Create assignment (admin only)
router.post('/api/create', isAuthenticated, isAdmin, assignmentController.createAssignment);

// Return assignment (admin only)
router.put('/api/return/:id', isAuthenticated, isAdmin, assignmentController.returnAssignment);

// Delete assignment (admin only)
router.delete('/api/delete/:id', isAuthenticated, isAdmin, assignmentController.deleteAssignment);

module.exports = router;
