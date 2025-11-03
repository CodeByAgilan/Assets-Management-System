// require DataTypes from sequelize
var DataTypes = require('sequelize').DataTypes;
// require database
var sequelize = require('../config/database');

// create Issue model
var Issue = sequelize.define('Issue', {
  // id field - primary key
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // asset name field
  assetName: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  // employee name field
  employeeName: { 
    type: DataTypes.STRING,
    allowNull: false
  },
  // quantity field - how many issued
  quantity: { 
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  // issue date field
  issueDate: { 
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  // status field - issued or returned
  status: {
    type: DataTypes.ENUM('issued', 'returned'),
    defaultValue: 'issued'
  }
});

// export Issue model
module.exports = Issue;
