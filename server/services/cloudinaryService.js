'use strict';

const cloudinary = require('../config/cloudinary');

const ensureConfigured = () => {
  const required = [
    process.env.CLOUDINARY_CLOUD_NAME,
    process.env.CLOUDINARY_API_KEY,
    process.env.CLOUDINARY_API_SECRET
  ];
  if (required.some((value) => !value)) {
    throw new Error('Cloudinary credentials are not configured');
  }
};

const uploadBuffer = async (buffer, options = {}) => {
  try {
    ensureConfigured();
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(options, (error, uploadResult) => {
        if (error) return reject(error);
        resolve(uploadResult);
      });
      stream.end(buffer);
    });

    if (!result?.secure_url || !result?.public_id || !result?.resource_type) {
      throw new Error('Cloudinary returned an incomplete response');
    }

    return {
      secure_url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type
    };
  } catch (error) {
    console.error('Cloudinary service error:', error);
    throw { name: 'CloudinaryError' };
  }
};

module.exports = { uploadBuffer };
