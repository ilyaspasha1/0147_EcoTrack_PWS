require('dotenv').config();

const { Sequelize } = require('sequelize');
const pg = require('pg');

const postgresUrl = process.env.POSTGRES_URL || '';
const useSsl =
  process.env.NODE_ENV === 'production' ||
  postgresUrl.toLowerCase().includes('supabase');

const sequelizeOptions = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
};

if (useSsl) {
  sequelizeOptions.dialectOptions = {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  };
}

const sequelize = postgresUrl
  ? new Sequelize(postgresUrl, sequelizeOptions)
  : new Sequelize('ecotrack', 'postgres', '', sequelizeOptions);

module.exports = sequelize;
