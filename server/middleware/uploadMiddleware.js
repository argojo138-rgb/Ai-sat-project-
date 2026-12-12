const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${path.extname(file.originalname || '.png')}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
});

const resolveUploadedImageUrl = async (req, folder = 'aegis') => {
  if (!req.file) return null;

  if (isCloudinaryConfigured()) {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder,
      resource_type: 'image',
    });
    fs.unlink(req.file.path, () => {});
    return result.secure_url;
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${req.file.filename}`;
};

module.exports = { upload, resolveUploadedImageUrl };
