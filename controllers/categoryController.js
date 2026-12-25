const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Category } = require('../models');

async function getAllCategories(req, res, next) {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']],
    });

    return res.status(200).json({
      status: 'success',
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
}

async function getCategoryById(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: category,
    });
  } catch (err) {
    return next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const name = req.body.name.trim();
    const description =
      req.body.description !== undefined ? req.body.description : null;

    const existing = await Category.findOne({ where: { name } });
    if (existing) {
      return res.status(409).json({
        status: 'error',
        message: 'Category name already exists',
      });
    }

    const category = await Category.create({ name, description });

    return res.status(201).json({
      status: 'success',
      message: 'Category created successfully',
      data: category,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found',
      });
    }

    const updates = {};

    if (req.body.name !== undefined) {
      const name = req.body.name.trim();
      const duplicate = await Category.findOne({
        where: {
          name,
          id: { [Op.ne]: category.id },
        },
      });
      if (duplicate) {
        return res.status(409).json({
          status: 'error',
          message: 'Category name already exists',
        });
      }
      updates.name = name;
    }

    if (req.body.description !== undefined) {
      updates.description = req.body.description;
    }

    await category.update(updates);

    return res.status(200).json({
      status: 'success',
      message: 'Category updated successfully',
      data: category,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({
        status: 'error',
        message: 'Category not found',
      });
    }

    await category.destroy();

    return res.status(200).json({
      status: 'success',
      message: 'Category deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
