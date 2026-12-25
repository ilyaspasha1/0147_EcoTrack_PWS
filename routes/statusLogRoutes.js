const express = require('express');
const { body, param } = require('express-validator');
const statusLogController = require('../controllers/statusLogController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

const reportIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer'),
];

const updateStatusValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer'),
  body('new_status')
    .isIn(['pending', 'in_progress', 'resolved', 'rejected'])
    .withMessage(
      'new_status must be one of: pending, in_progress, resolved, rejected'
    ),
  body('review_notes')
    .optional({ nullable: true })
    .isString()
    .withMessage('review_notes must be a string'),
];

router.patch(
  '/:id/status',
  authenticateToken,
  authorizeRoles('admin'),
  updateStatusValidation,
  statusLogController.updateReportStatus
);

router.get(
  '/:id/logs',
  authenticateToken,
  reportIdValidation,
  statusLogController.getReportStatusLogs
);

module.exports = router;
