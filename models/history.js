const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const History = sequelize.define('History', {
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
  action: { 
    type: DataTypes.ENUM('Issued', 'Returned', 'Scrapped'),
    allowNull: false
  },
  actionDate: { 
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  remarks: {
    type: DataTypes.TEXT
  }
});

module.exports = History;
