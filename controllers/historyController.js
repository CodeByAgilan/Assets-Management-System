const History = require('../models/history');

// Get all history
exports.getAllHistory = async (req, res) => {
  try {
    const history = await History.findAll({ order: [['id', 'DESC']] });
    res.render('history', { 
      history,
      user: req.session,
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (error) {
    console.error('Error fetching history:', error);
    req.flash('error', 'Error loading history');
    res.render('history', { history: [], user: req.session, success: [], error: req.flash('error') });
  }
};

// Get history as JSON
exports.getHistoryJSON = async (req, res) => {
  try {
    const history = await History.findAll({ order: [['id', 'DESC']] });
    res.json({ success: true, data: history });
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ success: false, message: 'Error loading history' });
  }
};

// Delete history entry (admin only)
exports.deleteHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const history = await History.findByPk(id);
    if (!history) {
      return res.status(404).json({ success: false, message: 'History record not found' });
    }

    await history.destroy();
    res.json({ success: true, message: 'History record deleted successfully' });
  } catch (error) {
    console.error('Error deleting history:', error);
    res.status(500).json({ success: false, message: 'Error deleting history record' });
  }
};
