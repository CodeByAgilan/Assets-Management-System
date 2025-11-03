const express = require('express');
const path = require('path');
const session = require('express-session');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');       
const flash = require('connect-flash');
const sequelize = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const assetRoutes = require('./routes/assetRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const stockRoutes = require('./routes/stockRoutes');
const issueRoutes = require('./routes/issueRoutes');
const returnRoutes = require('./routes/returnRoutes');
const scrapRoutes = require('./routes/scrapRoutes');
const historyRoutes = require('./routes/historyRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');

const { isAuthenticated } = require('./controllers/authController');

const app = express();
const PORT = 3011;

// Set Pug as view engine
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: 'asset-management-secret-key-2025',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: false // set to true if using HTTPS
  }
}));
app.use(flash());

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Make session data available to all views
app.use((req, res, next) => {
  res.locals.user = req.session || {};
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Routes
app.use('/', authRoutes);
app.get('/', isAuthenticated, (req, res) => {
  res.render('index', { user: req.session });
});

// Test dropdowns page
app.get('/test-dropdowns', isAuthenticated, (req, res) => {
  res.render('test-dropdowns', { user: req.session });
});

app.use('/employees', employeeRoutes);
app.use('/assets', assetRoutes);
app.use('/categories', categoryRoutes);
app.use('/stock', stockRoutes);
app.use('/issue', issueRoutes);
app.use('/return', returnRoutes);
app.use('/scrap', scrapRoutes);
app.use('/history', historyRoutes);
app.use('/assignments', assignmentRoutes);

// Test database connection and sync
sequelize.authenticate()
  .then(() => {
    console.log('Database connected successfully');
    return sequelize.sync({ alter: false }); // Use { force: true } to drop tables, { alter: true } to update schema
  })
  .then(() => {
    console.log('Database synchronized');
  })
  .catch(err => {
    console.error('Database connection error:', err);
  });

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

