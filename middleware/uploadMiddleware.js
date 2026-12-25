const multer = require('multer');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file
const MAX_FILES = 3;

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    const err = new Error(
      'Invalid file type. Only JPEG, PNG, and WebP images are allowed'
    );
    err.statusCode = 400;
    return cb(err, false);
  }

  return cb(null, true);
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
  fileFilter,
});

function uploadReportImages(req, res, next) {
  upload.array('images', MAX_FILES)(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      err.statusCode = 400;
      if (err.code === 'LIMIT_FILE_SIZE') {
        err.message =
          'File too large. Maximum allowed size is 5 MB per image';
      } else if (
        err.code === 'LIMIT_FILE_COUNT' ||
        err.code === 'LIMIT_UNEXPECTED_FILE'
      ) {
        err.message =
          'Too many files or invalid field name. Upload up to 3 images using the "images" field';
      }
      return next(err);
    }

    err.statusCode = err.statusCode || 400;
    return next(err);
  });
}

module.exports = {
  upload,
  uploadReportImages,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  MAX_FILES,
};
