const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const {
  Report,
  Category,
  User,
  ReportImage,
  StatusLog,
} = require('../models');

const VALID_STATUSES = ['pending', 'in_progress', 'resolved', 'rejected'];

async function createReport(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const categoryId = Number(req.body.category_id);
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found',
      });
    }

    const report = await Report.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      location: req.body.location.trim(),
      category_id: categoryId,
      latitude: req.body.latitude !== undefined ? req.body.latitude : null,
      longitude: req.body.longitude !== undefined ? req.body.longitude : null,
      user_id: req.user.id,
      status: 'pending',
    });

    return res.status(201).json({
      status: 'success',
      message: 'Report created successfully',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function getReports(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const where = {};
    const search = (req.query.search || '').trim();

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (req.query.status !== undefined) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          status: 'error',
          message: 'Invalid status filter',
        });
      }
      where.status = req.query.status;
    }

    if (req.query.category_id !== undefined) {
      const categoryId = Number(req.query.category_id);
      if (!Number.isInteger(categoryId) || categoryId < 1) {
        return res.status(400).json({
          status: 'error',
          message: 'category_id must be a positive integer',
        });
      }
      where.category_id = categoryId;
    }

    if (String(req.query.mine || '').toLowerCase() === 'true') {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Authentication required to filter your own reports',
        });
      }
      where.user_id = req.user.id;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const { count, rows } = await Report.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'description'],
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: ReportImage,
          as: 'images',
          attributes: ['id', 'image_url', 'storage_path', 'createdAt'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true,
    });

    return res.status(200).json({
      status: 'success',
      data: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getReportById(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const report = await Report.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'description'],
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: ReportImage,
          as: 'images',
          attributes: ['id', 'image_url', 'storage_path', 'createdAt'],
        },
        {
          model: StatusLog,
          as: 'statusLogs',
          include: [
            {
              model: User,
              as: 'admin',
              attributes: ['id', 'name', 'email'],
            },
          ],
        },
      ],
      order: [[{ model: StatusLog, as: 'statusLogs' }, 'createdAt', 'ASC']],
    });

    if (!report) {
      return res.status(404).json({
        status: 'error',
        message: 'Report not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateReport(req, res, next) {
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

    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.id === report.user_id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: you can only update your own reports',
      });
    }

    if (!isAdmin && report.status !== 'pending') {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: reports can only be updated while pending',
      });
    }

    if (!isAdmin && req.body.status !== undefined) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: community users cannot modify report status directly',
      });
    }

    const updates = {};

    if (req.body.title !== undefined) {
      updates.title = req.body.title.trim();
    }
    if (req.body.description !== undefined) {
      updates.description = req.body.description.trim();
    }
    if (req.body.location !== undefined) {
      updates.location = req.body.location.trim();
    }
    if (req.body.latitude !== undefined) {
      updates.latitude = req.body.latitude;
    }
    if (req.body.longitude !== undefined) {
      updates.longitude = req.body.longitude;
    }
    if (req.body.category_id !== undefined) {
      const categoryId = Number(req.body.category_id);
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({
          status: 'error',
          message: 'Category not found',
        });
      }
      updates.category_id = categoryId;
    }

    await report.update(updates);

    return res.status(200).json({
      status: 'success',
      message: 'Report updated successfully',
      data: report,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteReport(req, res, next) {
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

    const isAdmin = req.user.role === 'admin';
    const isOwner = req.user.id === report.user_id;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: you can only delete your own reports',
      });
    }

    if (!isAdmin && report.status !== 'pending') {
      return res.status(403).json({
        status: 'error',
        message: 'Forbidden: reports can only be deleted while pending',
      });
    }

    await report.destroy();

    return res.status(200).json({
      status: 'success',
      message: 'Report deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createReport,
  getReports,
  getReportById,
  updateReport,
  deleteReport,
};
