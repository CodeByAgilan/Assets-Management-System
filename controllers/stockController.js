// import Asset model
var Asset = require('../models/asset');

// Get stock view function
exports.getStock = async (req, res) => {
  try {
    // get all assets for stock
    var allAssets = await Asset.findAll({ order: [['id', 'ASC']] });
    console.log('Stock data loaded'); // debugging
    
    // prepare view data
    var userSession = req.session;
    var successMessages = req.flash('success');
    var errorMessages = req.flash('error');
    
    // render stock page
    res.render('stock', { 
      assets: allAssets,
      user: userSession,
      success: successMessages,
      error: errorMessages
    });
  } catch (error) {
    console.log('Error fetching stock:', error);
    req.flash('error', 'Error loading stock');
    
    var emptyAssets = [];
    res.render('stock', { 
      assets: emptyAssets, 
      user: req.session, 
      success: [], 
      error: req.flash('error') 
    });
  }
};

// Get stock as JSON function
exports.getStockJSON = async (req, res) => {
  try {
    // fetch assets
    var stockAssets = await Asset.findAll({ order: [['id', 'ASC']] });
    console.log('Sending stock as JSON'); // for debugging
    
    var response = { success: true, data: stockAssets };
    res.json(response);
  } catch (error) {
    console.log('Error fetching stock:', error);
    res.status(500);
    res.json({ success: false, message: 'Error loading stock' });
  }
};
