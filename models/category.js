// import DataTypes
var DataTypes = require('sequelize').DataTypes;
// import database config
var sequelize = require('../config/database');

// define Category model
var Category = sequelize.define('Category', {
  // id column
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // name column - must be unique
  name: { 
    type: DataTypes.STRING, 
    allowNull: false,
    unique: true
  },
  // description column - optional
  description: { 
    type: DataTypes.TEXT 
  }
});

// export model
module.exports = Category;
