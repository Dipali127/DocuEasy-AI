
const multer = require('multer');

// Store uploaded documents temporarily in server memory
const storage = multer.memoryStorage();

// Allow only PDF and image files
const upload = multer({
  storage: storage,

  fileFilter: function (req, file, cb) {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, PNG and WebP files are allowed.'), false);
    }
  },

  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

// Export middleware for single document upload
module.exports = upload.single('document');
