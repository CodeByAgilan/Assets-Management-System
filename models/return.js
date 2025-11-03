const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Return = sequelize.define('Return', {
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  assetName: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  employeeName: { 
    type: DataTypes.STRING,
    allowNull: false
  },
  quantity: { 
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  returnDate: { 
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  condition: {
    type: DataTypes.ENUM('good', 'damaged', 'needs_repair'),
    defaultValue: 'good'
  }
});

module.exports = Return;
