const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StatusLog = sequelize.define(
  'StatusLog',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    previous_status: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    new_status: {
      type: DataTypes.ENUM('pending', 'in_progress', 'resolved', 'rejected'),
      allowNull: false,
    },
    review_notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    report_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'reports',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    admin_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
    },
  },
  {
    tableName: 'status_logs',
    underscored: true,
    timestamps: true,
  }
);

module.exports = StatusLog;
