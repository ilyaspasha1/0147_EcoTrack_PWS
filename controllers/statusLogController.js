const { validationResult } = require('express-validator');
const { sequelize, Report, StatusLog, User } = require('../models');

async function updateReportStatus(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { new_status, review_notes } = req.body;

    const result = await sequelize.transaction(async (t) => {
      const report = await Report.findByPk(req.params.id, { transaction: t });
      if (!report) {
        return null;
      }

      const previousStatus = report.status;

      await report.update({ status: new_status }, { transaction: t });

      const statusLog = await StatusLog.create(
        {
          previous_status: previousStatus,
          new_status,
          review_notes: review_notes !== undefined ? review_notes : null,
          report_id: report.id,
          admin_id: req.user.id,
        },
        { transaction: t }
      );

      return { report, statusLog };
    });

    if (!result) {
      return res.status(404).json({
        status: 'error',
        message: 'Report not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Report status updated successfully',
      data: {
        report: result.report,
        statusLog: result.statusLog,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getReportStatusLogs(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const report = await Report.findByPk(req.params.id);
    if (!report) {
      return res.status(404).json({
        status: 'error',
        message: 'Report not found',
      });
    }

    const logs = await StatusLog.findAll({
      where: { report_id: report.id },
      include: [
        {
          model: User,
          as: 'admin',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [
        ['createdAt', 'ASC'],
        ['id', 'ASC'],
      ],
    });

    return res.status(200).json({
      status: 'success',
      data: logs,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  updateReportStatus,
  getReportStatusLogs,
};
