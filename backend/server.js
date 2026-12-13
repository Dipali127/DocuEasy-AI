
require('dotenv').config({
  path: require('path').join(__dirname, '.env')
});

const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://docueasy-ai-frontend.onrender.com'
  ]
}));

app.use(express.json());

// Routes
const route = require('./routes/router');
app.use('/api/documents', route);

// Global error handling middleware — must come after routes
const errorMiddleware = require('./middleware/errorMiddleware');
app.use(errorMiddleware);

const port = process.env.PORT || 3002;

app.listen(port, () => {
  console.log(`DocuEasy AI server running on port ${port}`);
});
