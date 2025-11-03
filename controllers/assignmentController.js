const AssetAssignment = require('../models/assetAssignment');
const Asset = require('../models/asset');
const Employee = require('../models/employee');
const sequelize = require('../config/database');

// Get all asset assignments (Employee-Asset relationships)
exports.getAllAssignments = async (req, res) => {
  try {
    var assignments = await AssetAssignment.findAll({ 
      where: { status: 'assigned' },
      order: [['id', 'DESC']] 
    });
    
    res.render('assignments', { 
      assignments: assignments,
      user: req.session,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.log('Error fetching assignments:', error);
    req.flash('error', 'Error loading assignments');
    res.render('assignments', { assignments: [], user: req.session, success: [], error: req.flash('error') });
  }
};

// Get assignments by employee
exports.getAssignmentsByEmployee = async (req, res) => {
  try {
    var employeeId = req.params.employeeId;
    
    var assignments = await AssetAssignment.findAll({
      where: { 
        employeeId: employeeId,
        status: 'assigned'
      },
      order: [['assignedDate', 'DESC']]
    });
    
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.log('Error fetching employee assignments:', error);
    res.status(500).json({ success: false, message: 'Error loading assignments' });
  }
};

// Get detailed assignments for a specific employee (JSON)
exports.getEmployeeAssignmentDetails = async (req, res) => {
  try {
    var employeeId = req.params.employeeId;
    
    var assignments = await AssetAssignment.findAll({
      where: { 
        employeeId: employeeId,
        status: 'assigned'
      },
      order: [['assignedDate', 'DESC']]
    });
    
    var employee = await Employee.findByPk(employeeId);
    
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }
    
    var employeeData = {
      id: employee.id,
      name: employee.name,
      email: employee.email,
      department: employee.department
    };
    
    res.json({ 
      success: true, 
      employee: employeeData,
      assignments: assignments 
    });
  } catch (error) {
    console.log('Error:', error);
    res.status(500).json({ success: false, message: 'Error loading details' });
  }
};

// Get assets JSON
exports.getAssignmentsJSON = async (req, res) => {
  try {
    var assignments = await AssetAssignment.findAll({ 
      where: { status: 'assigned' },
      order: [['id', 'DESC']] 
    });
    res.json({ success: true, data: assignments });
  } catch (error) {
    console.log('Error fetching assignments:', error);
    res.status(500).json({ success: false, message: 'Error loading assignments' });
  }
};

// Create new assignment (when issuing asset)
exports.createAssignment = async (req, res) => {
  try {
    var assetId = req.body.assetId;
    var employeeId = req.body.employeeId;
    var assetName = req.body.assetName;
    var employeeName = req.body.employeeName;
    var quantity = req.body.quantity;
    var notes = req.body.notes;
    
    if (!assetId || !employeeId || !assetName || !employeeName || !quantity) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    var assignment = await AssetAssignment.create({ 
      assetId: assetId,
      employeeId: employeeId,
      assetName: assetName, 
      employeeName: employeeName, 
      quantity: quantity,
      notes: notes,
      status: 'assigned'
    });
    
    res.json({ success: true, message: 'Asset assigned successfully', data: assignment });
  } catch (error) {
    console.log('Error creating assignment:', error);
    res.status(500).json({ success: false, message: 'Error creating assignment' });
  }
};

// Return assignment (mark as returned)
exports.returnAssignment = async (req, res) => {
  try {
    var id = req.params.id;

    var assignment = await AssetAssignment.findByPk(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    await assignment.update({ status: 'returned' });
    res.json({ success: true, message: 'Asset returned successfully' });
  } catch (error) {
    console.log('Error returning assignment:', error);
    res.status(500).json({ success: false, message: 'Error returning assignment' });
  }
};

// Delete assignment
exports.deleteAssignment = async (req, res) => {
  try {
    var id = req.params.id;

    var assignment = await AssetAssignment.findByPk(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    await assignment.destroy();
    res.json({ success: true, message: 'Assignment deleted successfully' });
  } catch (error) {
    console.log('Error deleting assignment:', error);
    res.status(500).json({ success: false, message: 'Error deleting assignment' });
  }
};
