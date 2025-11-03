const Scrap = require('../models/scrap');
const History = require('../models/history');
const Asset = require('../models/asset');

// Get all scraps
exports.getAllScraps = async (req, res) => {
  try {
    var scraps = await Scrap.findAll({ order: [['id', 'DESC']] });
    res.render('scrap', { 
      scraps: scraps,
      user: req.session,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.log('Error fetching scraps:', error);
    req.flash('error', 'Error loading scraps');
    res.render('scrap', { scraps: [], user: req.session, success: [], error: req.flash('error') });
  }
};

// Get scraps as JSON
exports.getScrapsJSON = async (req, res) => {
  try {
    var scraps = await Scrap.findAll({ order: [['id', 'DESC']] });
    res.json({ success: true, data: scraps });
  } catch (error) {
    console.log('Error fetching scraps:', error);
    res.status(500).json({ success: false, message: 'Error loading scraps' });
  }
};

// Create new scrap
exports.createScrap = async (req, res) => {
  try {
    var assetName = req.body.assetName;
    var category = req.body.category;
    var quantity = req.body.quantity;
    var scrapReason = req.body.scrapReason;
    var scrapDate = req.body.scrapDate;
    
    console.log('Creating scrap with data:', req.body);
    
    if (!assetName || !category || !quantity || !scrapReason) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Find the asset in the Asset table
    var asset = await Asset.findOne({ where: { name: assetName } });
    
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found in inventory' });
    }

    // Calculate current available quantity
    // Available = Total - Assigned - Scrapped
    var currentAssignedQty = asset.assignedQuantity || 0;
    var currentScrappedQty = asset.scrappedQuantity || 0;
    var currentAvailableQty = asset.quantity - currentAssignedQty - currentScrappedQty;
    
    // Check if scrapping quantity exceeds AVAILABLE quantity
    if (parseInt(quantity) > currentAvailableQty) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot scrap ' + quantity + ' units. Only ' + currentAvailableQty + ' units are available (Total: ' + asset.quantity + ', Assigned: ' + currentAssignedQty + ', Already Scrapped: ' + currentScrappedQty + ').'
      });
    }

    var scrap = await Scrap.create({ 
      assetName: assetName, 
      category: category, 
      quantity: quantity, 
      scrapReason: scrapReason, 
      scrapDate: scrapDate 
    });
    
    console.log('Scrap created:', scrap);
    
    // Update the Asset table - INCREASE scrappedQuantity (keep total quantity same)
    var totalQty = asset.quantity; // Total stays the same
    var assignedQty = asset.assignedQuantity || 0;
    var newScrappedQty = (asset.scrappedQuantity || 0) + parseInt(quantity);
    var newAvailableQty = totalQty - assignedQty - newScrappedQty;
    
    // Determine new status based on availability
    var newStatus = asset.status;
    if (newAvailableQty <= 0 && assignedQty === 0) {
      newStatus = 'Out of Stock'; // All scrapped or assigned
    } else if (newAvailableQty <= 0) {
      newStatus = 'In Use'; // Some assigned, none available
    } else if (assignedQty > 0) {
      newStatus = 'In Use'; // Some assigned, some available
    } else {
      newStatus = 'Available'; // None assigned, some available
    }
    
    await asset.update({
      scrappedQuantity: newScrappedQty,
      status: newStatus
    });
    
    console.log('Asset updated:');
    console.log('  Total (unchanged):', totalQty);
    console.log('  Assigned:', assignedQty);
    console.log('  Scrapped:', newScrappedQty, '(+' + quantity + ')');
    console.log('  Available:', newAvailableQty);
    console.log('  New status:', newStatus);
    
    // Create history entry
    await History.create({
      assetName: assetName,
      employeeName: 'System',
      action: 'Scrapped',
      actionDate: scrapDate || new Date(),
      quantity: quantity,
      remarks: 'Scrapped - Reason: ' + scrapReason + ' | Total: ' + totalQty + ' (Available: ' + newAvailableQty + ', Assigned: ' + assignedQty + ', Scrapped: ' + newScrappedQty + ')'
    });

    res.json({ 
      success: true, 
      message: 'Asset scrapped successfully! Total: ' + totalQty + ' (Available: ' + newAvailableQty + ', Assigned: ' + assignedQty + ', Scrapped: ' + newScrappedQty + ')', 
      data: scrap 
    });
  } catch (error) {
    console.log('Error creating scrap:', error);
    res.status(500).json({ success: false, message: 'Error scrapping asset' });
  }
};

// Update scrap
exports.updateScrap = async (req, res) => {
  try {
    var id = req.params.id;
    var assetName = req.body.assetName;
    var category = req.body.category;
    var quantity = req.body.quantity;
    var scrapReason = req.body.scrapReason;
    var scrapDate = req.body.scrapDate;

    var scrap = await Scrap.findByPk(id);
    if (!scrap) {
      return res.status(404).json({ success: false, message: 'Scrap record not found' });
    }

    await scrap.update({ 
      assetName: assetName, 
      category: category, 
      quantity: quantity, 
      scrapReason: scrapReason, 
      scrapDate: scrapDate 
    });
    res.json({ success: true, message: 'Scrap record updated successfully', data: scrap });
  } catch (error) {
    console.log('Error updating scrap:', error);
    res.status(500).json({ success: false, message: 'Error updating scrap record' });
  }
};

// Delete scrap
exports.deleteScrap = async (req, res) => {
  try {
    var id = req.params.id;

    var scrap = await Scrap.findByPk(id);
    if (!scrap) {
      return res.status(404).json({ success: false, message: 'Scrap record not found' });
    }

    await scrap.destroy();
    res.json({ success: true, message: 'Scrap record deleted successfully' });
  } catch (error) {
    console.log('Error deleting scrap:', error);
    res.status(500).json({ success: false, message: 'Error deleting scrap record' });
  }
};
