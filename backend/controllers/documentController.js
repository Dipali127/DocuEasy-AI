
const analyzeDocument = require('../services/geminiService');

const handleDocumentAnalysis = async (req, res) => {
  try {

    const file = req.file;
    const language = req.body.language;

    if (!file) {
      return res.status(400).json({ success: false, message: 'Please upload a document.' })
    }

    if (!language || !language.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your preferred language.' })
    }

    const analysis = await analyzeDocument(
      file,
      language.trim()
    );

    return res.status(200).json({
      success: true, message: 'Document analyzed successfully.', analysis
    });

  } catch (error) {

    console.error('Document analysis error:', error);

    return res.status(500).json({ success: false, message: 'Unable to analyze the document. Please try again.' })
  }
};

module.exports = handleDocumentAnalysis;