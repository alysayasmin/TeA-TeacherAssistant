'use strict';

const multer = require('multer');

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MATERIAL_TYPES = new Set([...IMAGE_TYPES, 'application/pdf']);

const createUpload = (allowedTypes) => multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter(req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Format file tidak didukung');
      error.name = 'InvalidFileType';
      return callback(error);
    }
    callback(null, true);
  }
});

const matchesSignature = (file) => {
  const buffer = file.buffer;
  if (file.mimetype === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (file.mimetype === 'image/png') {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
  }
  if (file.mimetype === 'image/webp') {
    return buffer.length >= 12 &&
      buffer.subarray(0, 4).toString() === 'RIFF' &&
      buffer.subarray(8, 12).toString() === 'WEBP';
  }
  if (file.mimetype === 'application/pdf') {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString() === '%PDF-';
  }
  return false;
};

const validateFileSignature = (req, res, next) => {
  if (!req.file || matchesSignature(req.file)) return next();
  const error = new Error('Format file tidak didukung');
  error.name = 'InvalidFileType';
  next(error);
};

module.exports = {
  MAX_FILE_SIZE,
  uploadCourseImage: createUpload(IMAGE_TYPES),
  uploadMaterialFile: createUpload(MATERIAL_TYPES),
  validateFileSignature
};
