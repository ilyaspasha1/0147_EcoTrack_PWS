const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportImage = sequelize.define(
  'ReportImage',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    image_url: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    storage_path: {
      type: DataTypes.STRING,
      allowNull: false,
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
  },
  {
    tableName: 'report_images',
    underscored: true,
    timestamps: true,
  }
);

module.exports = ReportImage;
