// require employee model
var Employee = require('../models/employee');

// Get all employees function
exports.getAllEmployees = async (req, res) => {
  try {
    // fetch all employees from database
    var allEmployees = await Employee.findAll({ order: [['id', 'ASC']] });
    console.log('Employees loaded'); // for debugging
    
    // prepare data for rendering
    var userSession = req.session;
    var successMsg = req.flash('success');
    var errorMsg = req.flash('error');
    
    // render employees page
    res.render('employees', { 
      employees: allEmployees,
      user: userSession,
      success: successMsg,
      error: errorMsg
    });
  } catch (error) {
    // handle error
    console.log('Error fetching employees:', error);
    req.flash('error', 'Error loading employees');
    
    var emptyEmployeeList = [];
    res.render('employees', { 
      employees: emptyEmployeeList, 
      user: req.session, 
      success: [], 
      error: req.flash('error') 
    });
  }
};

// Get employees in JSON format
exports.getEmployeesJSON = async (req, res) => {
  try {
    // get all employees
    var employeeList = await Employee.findAll({ order: [['id', 'ASC']] });
    console.log('Sending employee data as JSON'); // debugging
    
    // create response object
    var responseData = { success: true, data: employeeList };
    res.json(responseData);
  } catch (error) {
    console.log('Error fetching employees:', error);
    res.status(500);
    var errorResponse = { success: false, message: 'Error loading employees' };
    res.json(errorResponse);
  }
};

// Create new employee function
exports.createEmployee = async (req, res) => {
  try {
    // get employee details from request
    var employeeName = req.body.name;
    var employeeEmail = req.body.email;
    var employeeDepartment = req.body.department;
    var employeeStatus = req.body.status;
    
    // validation - check if all required fields are present
    if (!employeeName) {
      return res.status(400).json({ success: false, message: 'Name, email, and department are required' });
    }
    if (!employeeEmail) {
      return res.status(400).json({ success: false, message: 'Name, email, and department are required' });
    }
    if (!employeeDepartment) {
      return res.status(400).json({ success: false, message: 'Name, email, and department are required' });
    }

    // create employee in database
    var newEmployee = await Employee.create({ 
      name: employeeName, 
      email: employeeEmail, 
      department: employeeDepartment, 
      status: employeeStatus 
    });
    
    console.log('New employee created:', newEmployee); // for debugging
    
    // send success response
    res.json({ success: true, message: 'Employee created successfully', data: newEmployee });
  } catch (error) {
    console.log('Error creating employee:', error);
    
    // check if error is due to duplicate email
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400);
      res.json({ success: false, message: 'Email already exists' });
    } else {
      res.status(500);
      res.json({ success: false, message: 'Error creating employee' });
    }
  }
};

// Update employee function
exports.updateEmployee = async (req, res) => {
  try {
    // get employee id from URL
    var employeeId = req.params.id;
    
    // get updated data
    var updatedName = req.body.name;
    var updatedEmail = req.body.email;
    var updatedDepartment = req.body.department;
    var updatedStatus = req.body.status;

    // find employee by id
    var employeeToUpdate = await Employee.findByPk(employeeId);
    
    // check if employee exists
    if (!employeeToUpdate) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // update employee details
    employeeToUpdate.name = updatedName;
    employeeToUpdate.email = updatedEmail;
    employeeToUpdate.department = updatedDepartment;
    employeeToUpdate.status = updatedStatus;
    await employeeToUpdate.save();
    
    console.log('Employee updated'); // debugging
    
    res.json({ success: true, message: 'Employee updated successfully', data: employeeToUpdate });
  } catch (error) {
    console.log('Error updating employee:', error);
    
    // check for duplicate email error
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400);
      res.json({ success: false, message: 'Email already exists' });
    } else {
      res.status(500);
      res.json({ success: false, message: 'Error updating employee' });
    }
  }
};

// Delete employee function
exports.deleteEmployee = async (req, res) => {
  try {
    // get employee id
    var employeeId = req.params.id;

    // find employee
    var employeeToDelete = await Employee.findByPk(employeeId);
    
    // check if exists
    if (!employeeToDelete) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // delete employee
    await employeeToDelete.destroy();
    console.log('Employee deleted'); // for debugging
    
    res.json({ success: true, message: 'Employee deleted successfully' });
  } catch (error) {
    console.log('Error deleting employee:', error);
    res.status(500);
    res.json({ success: false, message: 'Error deleting employee' });
  }
};
