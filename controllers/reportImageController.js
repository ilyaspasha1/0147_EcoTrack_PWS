const { validationResult } = require('express-validator');
const { Report, ReportImage } = require('../models');
const storageService = require('../services/storageService');

async function uploadReportImages(req, res, next) {
  const uploadedPaths = [];

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one image file is required',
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
        message: 'Forbidden: you can only upload images to your own reports',
      });
    }

    const records = [];
    for (const file of req.files) {
      const { imageUrl, storagePath } = await storageService.uploadImage(
        file,
        report.id
      );
      uploadedPaths.push(storagePath);
      records.push({
        image_url: imageUrl,
        storage_path: storagePath,
        report_id: report.id,
      });
    }

    const createdImages = await ReportImage.bulkCreate(records);

    return res.status(201).json({
      status: 'success',
      message: 'Images uploaded successfully',
      data: createdImages,
    });
  } catch (err) {
    for (const storagePath of uploadedPaths) {
      try {
        await storageService.deleteImage(storagePath);
      } catch (_) {
        // Best-effort cleanup; preserve original error
      }
    }
    return next(err);
  }
}

async function deleteReportImage(req, res, next) {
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
        message: 'Forbidden: you can only delete images from your own reports',
      });
    }

    const image = await ReportImage.findOne({
      where: {
        id: req.params.imageId,
        report_id: report.id,
      },
    });
    if (!image) {
      return res.status(404).json({
        status: 'error',
        message: 'Report image not found',
      });
    }

    await storageService.deleteImage(image.storage_path);
    await image.destroy();

    return res.status(200).json({
      status: 'success',
      message: 'Report image deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  uploadReportImages,
  deleteReportImage,
};
