const path = require('path');
const multer = require('multer');
const config = require('../config/env');
const AppError = require('../utils/AppError');

const ALLOWED_MIME_TYPES = new Set([
  'text/csv',
  'application/csv',
  'text/x-csv',
  'application/x-csv',
  'application/vnd.ms-excel',
  'text/plain',
  'application/octet-stream', // Some browsers/OS send this for .csv; validated further by extension + content check
]);

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ext !== '.csv') {
    return cb(new AppError('Invalid file type. Only .csv files are accepted.', 400), false);
  }

  const mime = (file.mimetype || '').toLowerCase();
  if (mime && !ALLOWED_MIME_TYPES.has(mime)) {
    return cb(new AppError('Invalid file MIME type. Please upload a valid CSV file.', 400), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: config.maxUploadSizeBytes,
    files: 1,
  },
  fileFilter,
});

const uploadSingleCsv = (req, res, next) => {
  const handler = upload.single('file');
  handler(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new AppError(
              `File is too large. Maximum allowed size is ${config.maxUploadSizeMb} MB.`,
              400
            )
          );
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(new AppError('Unexpected upload field. Please attach the CSV using the "file" field.', 400));
        }
        return next(new AppError('File upload failed. Please try again with a valid CSV file.', 400));
      }
      return next(err);
    }

    if (!req.file) {
      return next(new AppError('Please select a CSV file to upload.', 400));
    }

    if (!req.file.buffer || req.file.buffer.length === 0) {
      return next(new AppError('The uploaded CSV file is empty.', 400));
    }

    return next();
  });
};

module.exports = {
  uploadSingleCsv,
};
