const { cloudinary } = require('../config/cloudinary');

function validateImageContent(buffer) {
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng = buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) {
    const error = new Error('Invalid image file content');
    error.statusCode = 400;
    throw error;
  }
}

async function uploadImage(buffer, folder = '3w-social-posts') {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    const error = new Error('Cloudinary is not configured');
    error.statusCode = 503;
    throw error;
  }
  validateImageContent(buffer);
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (error, result) => {
      if (error) return reject(error);
      resolve({ imageUrl: result.secure_url, imagePublicId: result.public_id });
    });
    stream.end(buffer);
  });
}

async function deleteImage(publicId) {
  if (publicId) await cloudinary.uploader.destroy(publicId);
}

module.exports = { uploadImage, deleteImage };
