const express = require('express');
const { body, param, query } = require('express-validator');
const reportController = require('../controllers/reportController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

function optionalAuthenticateToken(req, res, next) {
  if (!req.headers.authorization) {
    return next();
  }
  return authenticateToken(req, res, next);
}

const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer'),
];

const createReportValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Valid category_id is required'),
  body('latitude')
    .optional({ nullable: true })
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional({ nullable: true })
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
];

const updateReportValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty'),
  body('location')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Location cannot be empty'),
  body('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Valid category_id is required'),
  body('latitude')
    .optional({ nullable: true })
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional({ nullable: true })
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
];

const listReportsValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'in_progress', 'resolved', 'rejected'])
    .withMessage('Invalid status filter'),
  query('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('category_id must be a positive integer'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
];

router.post(
  '/',
  authenticateToken,
  authorizeRoles('community', 'admin'),
  createReportValidation,
  reportController.createReport
);
router.get(
  '/',
  optionalAuthenticateToken,
  listReportsValidation,
  reportController.getReports
);
router.get('/:id', idParamValidation, reportController.getReportById);
router.put(
  '/:id',
  authenticateToken,
  idParamValidation,
  updateReportValidation,
  reportController.updateReport
);
router.delete(
  '/:id',
  authenticateToken,
  idParamValidation,
  reportController.deleteReport
);

module.exports = router;
