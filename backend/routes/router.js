const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const handleDocumentAnalysis = require('../controllers/documentController');

router.post('/analyze', upload, handleDocumentAnalysis);

module.exports = router;
