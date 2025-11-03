const { Sequelize } = require('sequelize');
require('dotenv').config();


const sequelize = new Sequelize('EMP', 'postgres', 'Agilan@25', {
host: process.env.DB_HOST || 'localhost',
port: process.env.DB_PORT || 5432,
dialect: 'postgres',
logging: false
});


module.exports = sequelize;