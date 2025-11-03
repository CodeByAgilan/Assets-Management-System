// import DataTypes from sequelize
var DataTypes = require('sequelize').DataTypes;
// import database configuration
var sequelize = require('../config/database');

// Define Asset model
var Asset = sequelize.define('Asset', {
  // id field - primary key
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // name field - required
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  // category field - required
  category: { 
    type: DataTypes.STRING,
    allowNull: false
  },
  // quantity field - total available
  quantity: { 
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    comment: 'Total quantity available'
  },
  // assignedQuantity field - how many are assigned
  assignedQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    comment: 'Quantity currently assigned to employees'
  },
  // scrappedQuantity field - how many are scrapped
  scrappedQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
    comment: 'Quantity scrapped/disposed (no longer usable)'
  },
  // status field - enum type
  status: { 
    type: DataTypes.ENUM('Available', 'In Use', 'Maintenance', 'Out of Stock'),
    defaultValue: 'Available' 
  }
});

// export the model
module.exports = Asset;
