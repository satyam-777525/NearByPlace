const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cloudinary = require('cloudinary').v2;

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|webp|gif/;
  const mimetype = filetypes.test(file.mimetype);
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Only images are allowed (jpeg, jpg, png, webp, gif)!'));
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Check if Cloudinary is configured
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Middleware to upload image to Cloudinary (or fallback to local static URL)
const uploadImage = async (req, res, next) => {
  const isCloudinary =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET;

  const processFile = async (file) => {
    if (isCloudinary) {
      try {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'nearbyprice',
        });
        // Remove temporary file from local filesystem
        fs.unlinkSync(file.path);
        // Attach the Cloudinary URL to the file object
        file.imageUrl = result.secure_url;
      } catch (err) {
        console.error('Cloudinary upload failed, falling back to local storage:', err.message);
        file.imageUrl = `/uploads/${file.filename}`;
      }
    } else {
      // If Cloudinary isn't configured, serve locally
      file.imageUrl = `/uploads/${file.filename}`;
    }
  };

  try {
    if (req.file) {
      await processFile(req.file);
    }
    if (req.files) {
      if (Array.isArray(req.files)) {
        for (const file of req.files) {
          await processFile(file);
        }
      } else {
        // Object format like { logo: [...], banner: [...] }
        for (const field of Object.keys(req.files)) {
          for (const file of req.files[field]) {
            await processFile(file);
          }
        }
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { upload, uploadImage };
