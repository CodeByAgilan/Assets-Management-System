// require sequelize DataTypes
var DataTypes = require('sequelize').DataTypes;
// require database config
var sequelize = require('../config/database');

// create Employee model
var Employee = sequelize.define('Employee', {
  // id column - auto increment
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // name column - required field
  name: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  // email column - must be unique
  email: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true,
    validate: {
      isEmail: true // validate email format
    }
  },
  // department column
  department: { 
    type: DataTypes.STRING,
    allowNull: false
  },
  // status column - Active or Inactive
  status: { 
    type: DataTypes.ENUM('Active', 'Inactive'),
    defaultValue: 'Active' 
  }
});

// export model
module.exports = Employee;
