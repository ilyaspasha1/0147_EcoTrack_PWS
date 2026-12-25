const express = require('express');
const { param } = require('express-validator');
const reportImageController = require('../controllers/reportImageController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { uploadReportImages } = require('../middleware/uploadMiddleware');

const router = express.Router();

const reportIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer'),
];

const deleteImageValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Report ID must be a positive integer'),
  param('imageId')
    .isInt({ min: 1 })
    .withMessage('Image ID must be a positive integer'),
];

router.post(
  '/:id/images',
  authenticateToken,
  reportIdValidation,
  uploadReportImages,
  reportImageController.uploadReportImages
);

router.delete(
  '/:id/images/:imageId',
  authenticateToken,
  deleteImageValidation,
  reportImageController.deleteReportImage
);

module.exports = router;
