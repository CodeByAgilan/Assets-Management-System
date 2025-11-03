const sequelize = require('./config/database');
const User = require('./models/user');
const Asset = require('./models/asset');
const Employee = require('./models/employee');
const Category = require('./models/category');
const Issue = require('./models/issue');
const Return = require('./models/return');
const Scrap = require('./models/scrap');
const History = require('./models/history');

async function initializeDatabase() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connected successfully');

    console.log('Synchronizing database...');
    await sequelize.sync({ force: true }); // This will drop and recreate all tables
    console.log('Database synchronized');

    console.log('Creating default users...');
    
    // Create admin user
    await User.create({
      username: 'admin',
      password: 'admin123', // Will be hashed automatically
      email: 'admin@assetmanagement.com',
      role: 'admin',
      status: 'active'
    });
    console.log('Admin user created: username=admin, password=admin123');

    // Create normal user
    await User.create({
      username: 'user',
      password: 'user123', // Will be hashed automatically
      email: 'user@assetmanagement.com',
      role: 'user',
      status: 'active'
    });
    console.log('Normal user created: username=user, password=user123');

    // Seed some sample data
    console.log('Creating sample categories...');
    await Category.bulkCreate([
      { name: 'Electronics', description: 'Electronic devices and equipment' },
      { name: 'Furniture', description: 'Office and home furniture' },
      { name: 'Stationery', description: 'Office stationery and supplies' },
      { name: 'Appliances', description: 'Electrical appliances' }
    ]);

    console.log('Creating sample employees...');
    await Employee.bulkCreate([
      { name: 'John Doe', email: 'john.doe@company.com', department: 'IT', status: 'Active' },
      { name: 'Jane Smith', email: 'jane.smith@company.com', department: 'HR', status: 'Active' },
      { name: 'Bob Johnson', email: 'bob.johnson@company.com', department: 'Finance', status: 'Active' },
      { name: 'Alice Williams', email: 'alice.williams@company.com', department: 'Operations', status: 'Active' },
      { name: 'Charlie Brown', email: 'charlie.brown@company.com', department: 'IT', status: 'Inactive' }
    ]);

    console.log('Creating sample assets...');
    await Asset.bulkCreate([
      { name: 'Laptop Dell XPS 15', category: 'Electronics', quantity: 10, status: 'Available' },
      { name: 'Desktop HP ProDesk', category: 'Electronics', quantity: 15, status: 'Available' },
      { name: 'Office Desk', category: 'Furniture', quantity: 25, status: 'Available' },
      { name: 'Office Chair', category: 'Furniture', quantity: 30, status: 'Available' },
      { name: 'Printer Canon LBP', category: 'Electronics', quantity: 5, status: 'In Use' },
      { name: 'Notebook A4', category: 'Stationery', quantity: 100, status: 'Available' },
      { name: 'Pens Box', category: 'Stationery', quantity: 50, status: 'Available' },
      { name: 'Water Dispenser', category: 'Appliances', quantity: 3, status: 'Available' },
      { name: 'Microwave', category: 'Appliances', quantity: 2, status: 'Maintenance' },
      { name: 'Whiteboard', category: 'Furniture', quantity: 8, status: 'Available' }
    ]);

    console.log('\n===========================================');
    console.log('Database initialization completed successfully!');
    console.log('===========================================');
    console.log('\nLogin Credentials:');
    console.log('------------------');
    console.log('Admin User:');
    console.log('  Username: admin');
    console.log('  Password: admin123');
    console.log('\nNormal User:');
    console.log('  Username: user');
    console.log('  Password: user123');
    console.log('\nServer URL: http://localhost:3010');
    console.log('===========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initializeDatabase();
