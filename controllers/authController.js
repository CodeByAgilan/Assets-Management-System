// import user model
var User = require('../models/user');

// Render login page function
exports.loginPage = (req, res) => {
  // get flash messages
  var errorMessages = req.flash('error');
  var successMessages = req.flash('success');
  
  // render login view
  res.render('login', { 
    error: errorMessages,
    success: successMessages
  });
};

// Handle login function
exports.login = async (req, res) => {
  try {
    // get username and password from form
    var userName = req.body.username;
    var userPassword = req.body.password;

    // check if username and password are provided
    if (!userName) {
      req.flash('error', 'Please provide username and password');
      return res.redirect('/login');
    }
    if (!userPassword) {
      req.flash('error', 'Please provide username and password');
      return res.redirect('/login');
    }

    // find user in database by username
    var foundUser = await User.findOne({ where: { username: userName } });

    // check if user exists
    if (!foundUser) {
      req.flash('error', 'Invalid username or password');
      return res.redirect('/login');
    }

    // validate password using user method
    var passwordIsValid = await foundUser.validPassword(userPassword);

    // check if password is correct
    if (!passwordIsValid) {
      req.flash('error', 'Invalid username or password');
      return res.redirect('/login');
    }

    // check user status
    var userStatus = foundUser.status;
    if (userStatus !== 'active') {
      req.flash('error', 'Your account is inactive. Please contact administrator.');
      return res.redirect('/login');
    }

    // Set session data for logged in user
    req.session.userId = foundUser.id;
    req.session.username = foundUser.username;
    req.session.role = foundUser.role;
    req.session.email = foundUser.email;
    
    console.log('User logged in:', foundUser.username); // for debugging

    req.flash('success', 'Login successful!');
    res.redirect('/');
  } catch (error) {
    // log error to console
    console.log('Login error:', error);
    req.flash('error', 'An error occurred during login');
    res.redirect('/login');
  }
};

// Handle logout function
exports.logout = (req, res) => {
  // destroy session
  req.session.destroy((err) => {
    if (err) {
      console.log('Logout error:', err);
    }
    console.log('User logged out'); // debugging
    res.redirect('/login');
  });
};

// Middleware to check if user is authenticated
exports.isAuthenticated = (req, res, next) => {
  // check if session exists and has userId
  var sessionExists = req.session;
  var userIdExists = false;
  
  if (sessionExists) {
    if (req.session.userId) {
      userIdExists = true;
    }
  }
  
  if (userIdExists) {
    return next(); // user is logged in, continue
  }
  
  // user not logged in, redirect to login
  req.flash('error', 'Please login to access this page');
  res.redirect('/login');
};

// Middleware to check if user is admin
exports.isAdmin = (req, res, next) => {
  // check if session exists
  var sessionExists = req.session;
  var isUserAdmin = false;
  
  if (sessionExists) {
    if (req.session.role === 'admin') {
      isUserAdmin = true;
    }
  }
  
  if (isUserAdmin) {
    return next(); // user is admin, allow access
  }
  
  // user is not admin
  req.flash('error', 'Access denied. Admin privileges required.');
  res.redirect('/');
};
