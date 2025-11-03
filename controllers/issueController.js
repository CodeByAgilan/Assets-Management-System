const Issue = require('../models/issue');
const History = require('../models/history');
const AssetAssignment = require('../models/assetAssignment');
const Asset = require('../models/asset');
const Employee = require('../models/employee');

// Get all issues
exports.getAllIssues = async (req, res) => {
  try {
    const issues = await Issue.findAll({ order: [['id', 'DESC']] });
    res.render('issue', { 
      issues,
      user: req.session,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Error fetching issues:', error);
    req.flash('error', 'Error loading issues');
    res.render('issue', { issues: [], user: req.session, success: [], error: req.flash('error') });
  }
};

// Get issues as JSON
exports.getIssuesJSON = async (req, res) => {
  try {
    const issues = await Issue.findAll({ order: [['id', 'DESC']] });
    res.json({ success: true, data: issues });
  } catch (error) {
    console.error('Error fetching issues:', error);
    res.status(500).json({ success: false, message: 'Error loading issues' });
  }
};

// Create new issue
exports.createIssue = async (req, res) => {
  try {
    const { assetName, employeeName, quantity, issueDate, assetId, employeeId } = req.body;
    
    if (!assetName || !employeeName || !quantity) {
      return res.status(400).json({ success: false, message: 'Asset name, employee name, and quantity are required' });
    }

    // Find asset by name (required for validation and update)
    const asset = await Asset.findOne({ where: { name: assetName } });
    
    if (!asset) {
      return res.status(404).json({ success: false, message: `Asset "${assetName}" not found in inventory` });
    }

    // Calculate available quantity considering assigned and scrapped
    const assignedQty = asset.assignedQuantity || 0;
    const scrappedQty = asset.scrappedQuantity || 0;
    const availableQty = asset.quantity - assignedQty - scrappedQty;

    // Validate quantity does not exceed available
    if (parseInt(quantity) > availableQty) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot issue ${quantity} units of ${assetName}. Only ${availableQty} units available (Total: ${asset.quantity}, Assigned: ${assignedQty}, Scrapped: ${scrappedQty})`
      });
    }

    // Check if asset is in maintenance
    if (asset.status === 'Maintenance') {
      return res.status(400).json({ success: false, message: `Cannot issue ${assetName} - currently in maintenance` });
    }

    // Find or validate employee by name
    let employee = null;
    if (employeeId) {
      employee = await Employee.findByPk(employeeId);
    } else {
      employee = await Employee.findOne({ where: { name: employeeName } });
    }

    // Validate employee status
    if (employee && employee.status === 'Inactive') {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot issue asset to ${employeeName} - Employee is Inactive`
      });
    }

    const issue = await Issue.create({ assetName, employeeName, quantity, issueDate });
    
    // Create history entry
    await History.create({
      assetName,
      employeeName,
      action: 'Issued',
      actionDate: issueDate || new Date(),
      quantity,
      remarks: `Issued to ${employeeName}`
    });

    // Update asset assigned quantity in database (ALWAYS, not just when IDs provided)
    const newAssignedQty = (asset.assignedQuantity || 0) + parseInt(quantity);
    const currentScrappedQty = asset.scrappedQuantity || 0;
    const newAvailableQty = asset.quantity - newAssignedQty - currentScrappedQty;
    
    // Determine new status based on availability
    let newStatus = asset.status;
    if (newAvailableQty <= 0 && newAssignedQty > 0) {
      newStatus = 'Out of Stock';
    } else if (newAssignedQty > 0) {
      newStatus = 'In Use';
    } else {
      newStatus = 'Available';
    }
    
    await asset.update({ 
      assignedQuantity: newAssignedQty,
      status: newStatus
    });

    console.log(`Asset ${assetName} updated - Assigned: ${newAssignedQty}, Available: ${newAvailableQty}, Status: ${newStatus}`);

    // Create asset assignment record if employee found
    if (employee) {
      await AssetAssignment.create({
        assetId: asset.id,
        employeeId: employee.id,
        assetName,
        employeeName,
        quantity,
        assignedDate: issueDate || new Date(),
        status: 'assigned',
        notes: `Issued on ${issueDate || new Date().toISOString().split('T')[0]}`
      });
    }

    res.json({ 
      success: true, 
      message: `Asset issued successfully! Available: ${newAvailableQty} (Total: ${asset.quantity}, Assigned: ${newAssignedQty})`, 
      data: issue 
    });
  } catch (error) {
    console.error('Error creating issue:', error);
    res.status(500).json({ success: false, message: 'Error issuing asset' });
  }
};

// Update issue
exports.updateIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { assetName, employeeName, quantity, issueDate, status } = req.body;

    const issue = await Issue.findByPk(id);
    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    await issue.update({ assetName, employeeName, quantity, issueDate, status });
    res.json({ success: true, message: 'Issue updated successfully', data: issue });
  } catch (error) {
    console.error('Error updating issue:', error);
    res.status(500).json({ success: false, message: 'Error updating issue' });
  }
};

// Delete issue
exports.deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;

    const issue = await Issue.findByPk(id);
    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    // Allow deletion only if the asset in this issue has already been returned
    if (issue.status !== 'returned') {
      return res.status(400).json({ success: false, message: 'Cannot delete issue: asset has not been returned yet. Only returned issues can be deleted.' });
    }

    // Safe to delete (issue was returned)
    await issue.destroy();
    res.json({ success: true, message: 'Issue deleted successfully' });
  } catch (error) {
    console.error('Error deleting issue:', error);
    res.status(500).json({ success: false, message: 'Error deleting issue' });
  }
};
