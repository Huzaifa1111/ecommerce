import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

export async function uploadImage(file) {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: 'ecommerce-products',
      transformation: [
        { width: 800, height: 600, crop: 'limit', quality: 'auto' },
        { format: 'webp' }
      ]
    });
    return result;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
}

export async function deleteImage(publicId) {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary delete error:', error);
    throw error;
  }
}


// Add this function to /lib/cloudinary.js
export async function uploadAvatar(file) {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: 'ecommerce-avatars',
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
        { format: 'webp' }
      ]
    });
    return result;
  } catch (error) {
    console.error('Cloudinary avatar upload error:', error);
    throw error;
  }
}