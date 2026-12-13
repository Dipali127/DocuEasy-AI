# DocuEasy AI

**Understand every document, without the confusion.**

DocuEasy AI is an AI-powered document explainer that helps users understand official documents in simple language. Users can upload a PDF or an image of a document, select their preferred language, and receive an easy-to-understand explanation with important details, deadlines, potential risks, and recommended next steps.

It also includes a text-to-speech feature that reads the generated explanation aloud, making information more accessible.

## Live Demo

- **Live Application:** https://docueasy-ai-frontend.onrender.com
- **GitHub Repository:** https://github.com/Dipali127/DocuEasy-AI

## Problem Statement

Official documents often contain complex language, technical terms, and important conditions that can be difficult for people to understand.

Many users struggle to identify the purpose of a document, important deadlines, obligations, and actions they need to take.

DocuEasy AI addresses this problem by using AI to explain document contents in simple language and in the user's preferred language.

## Key Features

- **Document Upload:** Upload PDF documents and images (JPG, PNG, and WebP) from your computer.
- **Multilingual Explanations:** Choose your preferred language for document analysis.
- **Simple Summary:** Understand the purpose and main contents of a document.
- **Important Details:** Identify deadlines, amounts, obligations, and other important information.
- **Risk Warnings:** Highlight potentially important or concerning terms.
- **Next Steps:** Get actionable guidance based on the document.
- **Voice Support:** Listen to the generated explanation using browser-based text-to-speech.
- **Voice Controls:** Play, pause, resume, and stop the explanation.

## Voice Support Note

The text-to-speech feature depends on the speech voices available through the user's browser and device. Users can listen to the generated explanation in their preferred language only if a compatible voice is available through the browser's Web Speech API. If a compatible voice is unavailable, users can still read the generated text explanation in their preferred language, but audio playback may not work.

## Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- React Markdown
- Web Speech API

### Backend
- Node.js
- Express.js
- Google Gemini API
- Multer
- dotenv
- CORS

## How It Works

1. The user uploads a PDF or image of an official document.
2. The user selects their preferred language.
3. The React frontend sends the document and language to the Express backend.
4. The backend processes the uploaded document and sends its contents to the Gemini API for analysis.
5. The AI generates an explanation containing the document's purpose, important information, deadlines, risks, and next steps.
6. The frontend displays the generated explanation.
7. The user can listen to the explanation using the browser's text-to-speech functionality.

## Project Structure

```text
DocuEasy-AI/
│
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
└── README.md