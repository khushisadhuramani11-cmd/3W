const { cloudinary } = require('../config/cloudinary');

async function uploadImage(buffer) {
  if (!process.env.CLOUDINARY_CLOUD_NAME) throw new Error('Cloudinary is not configured');
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: '3w-social-posts', resource_type: 'image' }, (error, result) => {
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
