// require sequelize DataTypes
var DataTypes = require('sequelize').DataTypes;
// require database
var sequelize = require('../config/database');
// require bcrypt for password hashing
var bcrypt = require('bcrypt');

// create User model
var User = sequelize.define('User', {
  // id field
  id: { 
    type: DataTypes.INTEGER, 
    autoIncrement: true, 
    primaryKey: true 
  },
  // username field - must be unique
  username: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true 
  },
  // password field - will be hashed
  password: { 
    type: DataTypes.STRING, 
    allowNull: false 
  },
  // email field - must be unique and valid email
  email: { 
    type: DataTypes.STRING, 
    allowNull: false, 
    unique: true,
    validate: {
      isEmail: true
    }
  },
  // role field - admin or user
  role: { 
    type: DataTypes.ENUM('admin', 'user'), 
    defaultValue: 'user',
    allowNull: false
  },
  // status field - active or inactive
  status: { 
    type: DataTypes.ENUM('active', 'inactive'), 
    defaultValue: 'active' 
  }
}, {
  // hooks for password hashing
  hooks: {
    // before creating new user
    beforeCreate: async (user) => {
      // check if password exists
      if (user.password) {
        // generate salt
        var saltRounds = 10;
        var salt = await bcrypt.genSalt(saltRounds);
        // hash password
        var hashedPassword = await bcrypt.hash(user.password, salt);
        user.password = hashedPassword;
      }
    },
    // before updating user
    beforeUpdate: async (user) => {
      // check if password was changed
      var passwordChanged = user.changed('password');
      if (passwordChanged) {
        // generate salt
        var saltRounds = 10;
        var salt = await bcrypt.genSalt(saltRounds);
        // hash new password
        var hashedPassword = await bcrypt.hash(user.password, salt);
        user.password = hashedPassword;
      }
    }
  }
});

// Method to validate password - called on user instance
User.prototype.validPassword = async function(password) {
  // compare provided password with hashed password
  var isPasswordCorrect = await bcrypt.compare(password, this.password);
  return isPasswordCorrect;
};

// export User model
module.exports = User;
