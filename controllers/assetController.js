// importing the asset model from models folder
var Asset = require('../models/asset');
var Scrap = require('../models/scrap');
var Category = require('../models/category');

// function to get all assets from database
exports.getAllAssets = async (req, res) => {
  try {
    // finding all assets from database
    var allAssets = await Asset.findAll({ order: [['id', 'ASC']] });
    // also load categories so the asset form can render a dropdown
    var allCategories = await Category.findAll({ order: [['id', 'ASC']] });
    console.log('Assets fetched successfully'); // for debugging
    
    // getting session data
    var userSession = req.session;
    var successMessages = req.flash('success');
    var errorMessages = req.flash('error');
    
    // rendering the assets page with data
    res.render('assets', { 
      assets: allAssets,
      categories: allCategories,
      user: userSession,
      success: successMessages,
      error: errorMessages
    });
  } catch (error) {
    // if error occurs, log it to console
    console.log('Error fetching assets:', error);
    req.flash('error', 'Error loading assets');
    
    // render page with empty assets array
    var emptyAssets = [];
    var emptyCategories = [];
    res.render('assets', { 
      assets: emptyAssets, 
      categories: emptyCategories,
      user: req.session, 
      success: [], 
      error: req.flash('error') 
    });
  }
};

// function to get assets in JSON format for API
exports.getAssetsJSON = async (req, res) => {
  try {
    // get all assets
    var allAssets = await Asset.findAll({ order: [['id', 'ASC']] });
    
    // get all scrapped asset names
    var scrappedAssets = await Scrap.findAll();
    var scrappedNames = [];
    for (var i = 0; i < scrappedAssets.length; i++) {
      scrappedNames.push(scrappedAssets[i].assetName);
    }
    
    // filter out scrapped assets
    var availableAssets = [];
    for (var j = 0; j < allAssets.length; j++) {
      var asset = allAssets[j];
      var isScrapped = false;
      for (var k = 0; k < scrappedNames.length; k++) {
        if (asset.name === scrappedNames[k]) {
          isScrapped = true;
          break;
        }
      }
      if (!isScrapped) {
        availableAssets.push(asset);
      }
    }
    
    console.log('Sending assets as JSON (excluding scrapped)'); // debugging
    
    // send success response with non-scrapped assets only
    var response = { success: true, data: availableAssets };
    res.json(response);
  } catch (error) {
    console.log('Error:', error);
    // send error response with status code 500
    res.status(500);
    var errorResponse = { success: false, message: 'Error loading assets' };
    res.json(errorResponse);
  }
};

// function to get ALL assets including scrapped ones (for scrap page)
exports.getAllAssetsJSON = async (req, res) => {
  try {
    // get all assets without filtering
    var allAssets = await Asset.findAll({ order: [['id', 'ASC']] });
    console.log('Sending all assets as JSON (including scrapped)'); // debugging
    
    // send success response with all assets
    var response = { success: true, data: allAssets };
    res.json(response);
  } catch (error) {
    console.log('Error:', error);
    // send error response with status code 500
    res.status(500);
    var errorResponse = { success: false, message: 'Error loading assets' };
    res.json(errorResponse);
  }
};

// function to create a new asset
exports.createAsset = async (req, res) => {
  try {
    // get data from request body
    var assetName = req.body.name;
    var assetCategory = req.body.category;
    var assetQuantity = req.body.quantity;
    var assetStatus = req.body.status;
    
    // check if required fields are present
    if (!assetName) {
      var errorMsg = { success: false, message: 'Name, category, and quantity are required' };
      return res.status(400).json(errorMsg);
    }
    if (!assetCategory) {
      var errorMsg = { success: false, message: 'Name, category, and quantity are required' };
      return res.status(400).json(errorMsg);
    }
    if (!assetQuantity) {
      var errorMsg = { success: false, message: 'Name, category, and quantity are required' };
      return res.status(400).json(errorMsg);
    }

    // ensure the category exists in categories table
    var foundCategory = await Category.findOne({ where: { name: assetCategory } });
    if (!foundCategory) {
      return res.status(400).json({ success: false, message: 'Category must be selected from the existing list' });
    }

    // create new asset in database
    var newAsset = await Asset.create({ 
      name: assetName, 
      category: assetCategory, 
      quantity: assetQuantity, 
      status: assetStatus 
    });
    
    console.log('Asset created:', newAsset); // debugging
    
    // send success response
    var successMsg = { success: true, message: 'Asset created successfully', data: newAsset };
    res.json(successMsg);
  } catch (error) {
    console.log('Error creating asset:', error);
    res.status(500);
    var errorMsg = { success: false, message: 'Error creating asset' };
    res.json(errorMsg);
  }
};

// function to update existing asset
exports.updateAsset = async (req, res) => {
  try {
    // get asset id from URL params
    var assetId = req.params.id;
    
    // get updated data from request
    var updatedName = req.body.name;
    var updatedCategory = req.body.category;
    var updatedQuantity = req.body.quantity;
    var updatedStatus = req.body.status;

    // find asset by id
    var assetToUpdate = await Asset.findByPk(assetId);
    
    // check if asset exists
    if (!assetToUpdate) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    // update asset with new data
    assetToUpdate.name = updatedName;
    assetToUpdate.category = updatedCategory;
    assetToUpdate.quantity = updatedQuantity;
    assetToUpdate.status = updatedStatus;
    await assetToUpdate.save();
    
    console.log('Asset updated successfully'); // for debugging
    
    var successResponse = { success: true, message: 'Asset updated successfully', data: assetToUpdate };
    res.json(successResponse);
  } catch (error) {
    console.log('Error updating asset:', error);
    res.status(500);
    res.json({ success: false, message: 'Error updating asset' });
  }
};

// function to delete an asset
exports.deleteAsset = async (req, res) => {
  try {
    // get id from params
    var assetId = req.params.id;

    // find the asset
    var assetToDelete = await Asset.findByPk(assetId);
    
    // check if asset exists or not
    if (!assetToDelete) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    // prevent deletion if asset status forbids deletion
    var blockedStatuses = ['In Use', 'Maintenance', 'Out of Stock'];
    if (assetToDelete.status && blockedStatuses.includes(assetToDelete.status)) {
      return res.status(400).json({ success: false, message: `Cannot delete asset: status is '${assetToDelete.status}'. Only assets with status 'Available' can be deleted.` });
    }

    // prevent deletion if asset is currently assigned to employees
    if (assetToDelete.assignedQuantity && assetToDelete.assignedQuantity > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete asset: it is currently assigned to one or more employees' });
    }

    // delete the asset
    await assetToDelete.destroy();
    console.log('Asset deleted successfully'); // debugging
    
    res.json({ success: true, message: 'Asset deleted successfully' });
  } catch (error) {
    console.log('Error deleting asset:', error);
    res.status(500);
    res.json({ success: false, message: 'Error deleting asset' });
  }
};
