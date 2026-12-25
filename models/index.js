const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Report = require('./Report');
const ReportImage = require('./ReportImage');
const StatusLog = require('./StatusLog');

// User 1:N Report
User.hasMany(Report, { foreignKey: 'user_id', as: 'reports' });
Report.belongsTo(User, { foreignKey: 'user_id', as: 'reporter' });

// Category 1:N Report
Category.hasMany(Report, { foreignKey: 'category_id', as: 'reports' });
Report.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// Report 1:N ReportImage
Report.hasMany(ReportImage, {
  foreignKey: 'report_id',
  as: 'images',
  onDelete: 'CASCADE',
  hooks: true,
});
ReportImage.belongsTo(Report, {
  foreignKey: 'report_id',
  as: 'report',
  onDelete: 'CASCADE',
});

// Report 1:N StatusLog
Report.hasMany(StatusLog, {
  foreignKey: 'report_id',
  as: 'statusLogs',
  onDelete: 'CASCADE',
  hooks: true,
});
StatusLog.belongsTo(Report, {
  foreignKey: 'report_id',
  as: 'report',
  onDelete: 'CASCADE',
});

// User (admin) 1:N StatusLog
User.hasMany(StatusLog, { foreignKey: 'admin_id', as: 'reviews' });
StatusLog.belongsTo(User, { foreignKey: 'admin_id', as: 'admin' });

module.exports = {
  sequelize,
  User,
  Category,
  Report,
  ReportImage,
  StatusLog,
};
