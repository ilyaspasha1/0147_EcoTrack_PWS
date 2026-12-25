const express = require('express');
const { body, param } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
];

const createCategoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string'),
];

const updateCategoryValidation = [
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category name cannot be empty'),
  body('description')
    .optional({ nullable: true })
    .isString()
    .withMessage('Description must be a string'),
];

router.get('/', categoryController.getAllCategories);
router.get('/:id', idParamValidation, categoryController.getCategoryById);
router.post(
  '/',
  authenticateToken,
  authorizeRoles('admin'),
  createCategoryValidation,
  categoryController.createCategory
);
router.put(
  '/:id',
  authenticateToken,
  authorizeRoles('admin'),
  idParamValidation,
  updateCategoryValidation,
  categoryController.updateCategory
);
router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('admin'),
  idParamValidation,
  categoryController.deleteCategory
);

module.exports = router;
