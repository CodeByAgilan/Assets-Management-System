const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Scrap = sequelize.define('Scrap', {
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  assetName: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  category: { 
    type: DataTypes.STRING,
    allowNull: false
  },
  quantity: { 
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  scrapReason: { 
    type: DataTypes.ENUM('Damaged', 'Obsolete', 'Expired', 'Lost'),
    allowNull: false
  },
  scrapDate: { 
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
});

module.exports = Scrap;
