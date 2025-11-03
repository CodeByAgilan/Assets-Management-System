const Return = require('../models/return');
const History = require('../models/history');
const AssetAssignment = require('../models/assetAssignment');
const Asset = require('../models/asset');
const Issue = require('../models/issue');
const { Op } = require('sequelize');

// Get all returns
exports.getAllReturns = async (req, res) => {
  try {
    const returns = await Return.findAll({ order: [['id', 'DESC']] });
    res.render('return', { 
      returns,
      user: req.session,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Error fetching returns:', error);
    req.flash('error', 'Error loading returns');
    res.render('return', { returns: [], user: req.session, success: [], error: req.flash('error') });
  }
};

// Get returns as JSON
exports.getReturnsJSON = async (req, res) => {
  try {
    const returns = await Return.findAll({ order: [['id', 'DESC']] });
    res.json({ success: true, data: returns });
  } catch (error) {
    console.error('Error fetching returns:', error);
    res.status(500).json({ success: false, message: 'Error loading returns' });
  }
};

// Create new return
exports.createReturn = async (req, res) => {
  try {
    const { assetName, employeeName, quantity, returnDate, condition, assetId, employeeId } = req.body;
    
    if (!assetName || !employeeName || !quantity) {
      return res.status(400).json({ success: false, message: 'Asset name, employee name, and quantity are required' });
    }

    // Find asset by name
    const asset = await Asset.findOne({ where: { name: assetName } });
    
    if (!asset) {
      return res.status(404).json({ success: false, message: `Asset "${assetName}" not found in inventory` });
    }

    // ALWAYS validate that the employee has issued this asset (not just when IDs provided)
    const activeIssues = await Issue.findAll({
      where: {
        assetName: assetName,
        employeeName: employeeName,
        status: 'issued'
      }
    });

    if (!activeIssues || activeIssues.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot return asset. ${employeeName} has no active issues for ${assetName}.`
      });
    }

    // Calculate total issued quantity for this employee
    const totalIssuedQuantity = activeIssues.reduce((sum, issue) => {
      return sum + (issue.quantity || 0);
    }, 0);

    // Check if return quantity exceeds issued quantity
    if (parseInt(quantity) > totalIssuedQuantity) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot return ${quantity} units. ${employeeName} only has ${totalIssuedQuantity} units of ${assetName} issued. Return quantity must be less than or equal to issued quantity.`
      });
    }

    const returnRecord = await Return.create({ assetName, employeeName, quantity, returnDate, condition });
    
    // Create history entry
    await History.create({
      assetName,
      employeeName,
      action: 'Returned',
      actionDate: returnDate || new Date(),
      quantity,
      remarks: `Returned by ${employeeName} - Condition: ${condition || 'good'}`
    });

    // Update issue records to 'returned' status (ALWAYS, not just when IDs provided)
    // Process oldest issues first
    let remainingReturnQty = parseInt(quantity);
    for (const issue of activeIssues) {
      if (remainingReturnQty <= 0) break;
      
      const issueQty = issue.quantity || 0;
      if (remainingReturnQty >= issueQty) {
        // Fully return this issue
        await issue.update({ status: 'returned' });
        remainingReturnQty -= issueQty;
      } else {
        // Partial return - reduce quantity on this issue
        await issue.update({ 
          quantity: issueQty - remainingReturnQty,
          status: 'issued' // Still issued with reduced quantity
        });
        remainingReturnQty = 0;
      }
    }

    // Update asset assigned quantity in database (ALWAYS)
    const newAssignedQty = Math.max(0, (asset.assignedQuantity || 0) - parseInt(quantity));
    const scrappedQty = asset.scrappedQuantity || 0;
    const newAvailableQty = asset.quantity - newAssignedQty - scrappedQty;
    
    // Determine new status based on availability
    let newStatus = asset.status;
    if (newAssignedQty === 0 && newAvailableQty > 0) {
      newStatus = 'Available';
    } else if (newAvailableQty > 0) {
      newStatus = 'In Use';
    } else {
      newStatus = 'Out of Stock';
    }
    
    await asset.update({ 
      assignedQuantity: newAssignedQty,
      status: newStatus
    });

    console.log(`Asset ${assetName} updated after return - Assigned: ${newAssignedQty}, Available: ${newAvailableQty}, Status: ${newStatus}`);

    // Find and update assignment record if employee exists
    const employee = await Employee.findOne({ where: { name: employeeName } });
    if (employee) {
      const assignment = await AssetAssignment.findOne({
        where: {
          assetId: asset.id,
          employeeId: employee.id,
          status: 'assigned'
        }
      });

      if (assignment) {
        // Check if all quantities have been returned
        const remainingIssues = await Issue.findAll({
          where: {
            assetName: assetName,
            employeeName: employeeName,
            status: 'issued'
          }
        });

        if (!remainingIssues || remainingIssues.length === 0) {
          await assignment.update({ status: 'returned' });
        }
      }
    }

    res.json({ success: true, message: 'Asset returned successfully', data: returnRecord });
  } catch (error) {
    console.error('Error creating return:', error);
    res.status(500).json({ success: false, message: 'Error returning asset' });
  }
};

// Update return
exports.updateReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const { assetName, employeeName, quantity, returnDate, condition } = req.body;

    const returnRecord = await Return.findByPk(id);
    if (!returnRecord) {
      return res.status(404).json({ success: false, message: 'Return not found' });
    }

    await returnRecord.update({ assetName, employeeName, quantity, returnDate, condition });
    res.json({ success: true, message: 'Return updated successfully', data: returnRecord });
  } catch (error) {
    console.error('Error updating return:', error);
    res.status(500).json({ success: false, message: 'Error updating return' });
  }
};

// Delete return
exports.deleteReturn = async (req, res) => {
  try {
    const { id } = req.params;

    const returnRecord = await Return.findByPk(id);
    if (!returnRecord) {
      return res.status(404).json({ success: false, message: 'Return not found' });
    }

    await returnRecord.destroy();
    res.json({ success: true, message: 'Return deleted successfully' });
  } catch (error) {
    console.error('Error deleting return:', error);
    res.status(500).json({ success: false, message: 'Error deleting return' });
  }
};
