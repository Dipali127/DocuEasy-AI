const multer = require('multer');

const errorMiddleware = (error, req, res, next) => {

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.message?.includes('Only PDF')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    success: false,
    message: 'Something went wrong.'
  });
};

module.exports = errorMiddleware;