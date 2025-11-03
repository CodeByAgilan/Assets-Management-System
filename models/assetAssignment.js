// require sequelize DataTypes
var DataTypes = require('sequelize').DataTypes;
// require database
var sequelize = require('../config/database');

// This model is for tracking current asset assignments to employees
var AssetAssignment = sequelize.define('AssetAssignment', {
  // id column - primary key
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // assetId - foreign key to Asset
  assetId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Assets',
      key: 'id'
    }
  },
  // employeeId - foreign key to Employee
  employeeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Employees',
      key: 'id'
    }
  },
  // assetName - storing name for quick access
  assetName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // employeeName - storing name for quick access
  employeeName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  // quantity - how many assigned
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  // assignedDate - when asset was assigned
  assignedDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  // status - assigned or returned
  status: {
    type: DataTypes.ENUM('assigned', 'returned'),
    defaultValue: 'assigned'
  },
  // notes - any additional notes
  notes: {
    type: DataTypes.TEXT
  }
});

// export model
module.exports = AssetAssignment;
