
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("English");
  const [analysisLanguage, setAnalysisLanguage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState("");

  // Voice-related states
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  // Stop any ongoing speech
  const stopSpeech = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    stopSpeech();
    setVoiceError("");
    setError("");
    setAnalysis("");
    setAnalysisLanguage("");
    setFile(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please upload a PDF or an image (JPG, PNG, WebP).");
      event.target.value = "";
      return;
    }

    // Validate file size (maximum 10 MB)
    const maxFileSize = 10 * 1024 * 1024;

    if (selectedFile.size > maxFileSize) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a document first.");
      return;
    }

    if (!language.trim()) {
      setError("Please enter your preferred language.");
      return;
    }

    try {
      stopSpeech();
      setVoiceError("");
      setLoading(true);
      setError("");
      setAnalysis("");
      setAnalysisLanguage("");

      const selectedLanguage = language.trim();

      const formData = new FormData();

      formData.append("document", file);
      formData.append("language", selectedLanguage);

      const response = await fetch(
        "https://docueasy-ai-backend.onrender.com/api/documents/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Unable to process the server response. Please try again."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Document analysis failed."
        );
      }

      if (!data.analysis) {
        throw new Error("No analysis was returned. Please try again.");
      }

      setAnalysis(data.analysis);
      setAnalysisLanguage(selectedLanguage);

    } catch (error) {
      setError(
        error.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Read the AI-generated explanation aloud
  const handleSpeak = () => {
    if (!analysis) return;

    setVoiceError("");

    if (!("speechSynthesis" in window)) {
      setVoiceError("Your browser does not support text-to-speech.");
      return;
    }

    // Stop previous speech before starting again
    window.speechSynthesis.cancel();

    // Remove Markdown formatting before speaking
    const plainText = analysis
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/!\[.*?\]\(.*?\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/^#{1,6}\s*/gm, "")
      .replace(/^\s*[-*+]\s+/gm, "")
      .replace(/^\s*\d+\.\s+/gm, "")
      .replace(/[*_~`>]/g, "")
      .replace(/\n{2,}/g, ". ")
      .trim();

    if (!plainText) {
      setVoiceError("There is no readable text to play.");
      return;
    }

    // Map language names to speech language codes
    const languageMap = {
      english: "en-IN",

      // 22 Scheduled Indian languages
      assamese: "as-IN",
      bengali: "bn-IN",
      bodo: "brx-IN",
      dogri: "doi-IN",
      gujarati: "gu-IN",
      hindi: "hi-IN",
      kannada: "kn-IN",
      kashmiri: "ks-IN",
      konkani: "kok-IN",
      maithili: "mai-IN",
      malayalam: "ml-IN",
      manipuri: "mni-IN",
      marathi: "mr-IN",
      nepali: "ne-IN",
      odia: "or-IN",
      punjabi: "pa-IN",
      sanskrit: "sa-IN",
      santali: "sat-IN",
      sindhi: "sd-IN",
      tamil: "ta-IN",
      telugu: "te-IN",
      urdu: "ur-IN",
    };

    // Use the language selected during successful analysis
    const selectedLanguage =
      languageMap[analysisLanguage.trim().toLowerCase()];

    if (!selectedLanguage) {
      setVoiceError(
        "Please enter a language supported by DocuEasy AI."
      );
      return;
    }

    // Get the latest available browser voices
    const voices = window.speechSynthesis.getVoices();

    if (voices.length === 0) {
      setVoiceError(
        "Browser voices are not loaded yet. Please try again in a moment."
      );
      return;
    }

    // Find an exact language match first
    const selectedVoice =
      voices.find(
        (voice) =>
          voice.lang.toLowerCase() === selectedLanguage.toLowerCase()
      ) ||
      // Otherwise, check for a matching base language code
      voices.find(
        (voice) =>
          voice.lang.toLowerCase().split("-")[0] ===
          selectedLanguage.toLowerCase().split("-")[0]
      );

    // Check whether the selected language is available
    if (!selectedVoice) {
      setVoiceError(
        `${analysisLanguage} voice playback is not available on your device. You can still read the explanation above.`
      );
      return;
    }

    const utterance = new SpeechSynthesisUtterance(plainText);

    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (event) => {
      setIsSpeaking(false);
      setIsPaused(false);

      if (event.error !== "canceled" && event.error !== "interrupted") {
        setVoiceError("Unable to play the explanation. Please try again.");
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // Pause speech
  const handlePause = () => {
    window.speechSynthesis.pause();
    setIsPaused(true);
  };

  // Resume paused speech
  const handleResume = () => {
    window.speechSynthesis.resume();
    setIsPaused(false);
  };

  // Stop speech
  const handleStop = () => {
    stopSpeech();
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">D</span>
          <span>DocuEasy AI</span>
        </div>

        <span className="header-tagline">
          Understand every document.
        </span>
      </header>

      <main className="main-container">
        <section className="hero">
          <span className="eyebrow">AI DOCUMENT EXPLAINER</span>

          <h1>
            Understand your documents,
            <br />
            <span>without the confusion.</span>
          </h1>

          <p>
            Upload any official document and get a simple explanation,
            important details, deadlines and potential risks in your
            preferred language.
          </p>
        </section>

        <section className="upload-card">
          <h2>Upload your document</h2>

          <p className="section-description">
            Upload a PDF document or a photograph of your document.
          </p>

          <label className="upload-area" htmlFor="document-upload">
            <div className="upload-icon">↑</div>

            <h3>Choose a document to upload</h3>

            <p>Click to browse files from your device</p>

            <span className="file-formats">
              PDF, JPG, PNG or WebP (Maximum size: 10 MB)
            </span>

            <input
              id="document-upload"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              disabled={loading}
            />
          </label>

          {file && (
            <div className="selected-file">
              <span className="file-icon">📄</span>

              <div className="file-details">
                <strong>{file.name}</strong>

                <span>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>

              <button
                className="remove-file"
                onClick={() => {
                  stopSpeech();
                  setVoiceError("");
                  setFile(null);
                  setError("");
                  setAnalysis("");
                  setAnalysisLanguage("");

                  document.getElementById("document-upload").value = "";
                }}
                disabled={loading}
                aria-label="Remove selected document"
              >
                ×
              </button>
            </div>
          )}

          <div className="language-section">
            <label htmlFor="language">
              Choose your preferred language
            </label>

            <input
              id="language"
              type="text"
              placeholder="Enter a language (e.g. Hindi, Bengali, Tamil)"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              disabled={loading}
            />
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={!file || loading}
          >
            {loading ? "Analyzing document..." : "Analyze document"}
            {!loading && <span> →</span>}
          </button>

          <p className="privacy-note">
            Your document is temporarily processed for AI analysis
            and is not saved in a document history.
          </p>
        </section>

        {analysis && (
          <section className="analysis-card">
            <h2>Document Analysis</h2>

            <div className="analysis-content">
              <ReactMarkdown>
                {analysis}
              </ReactMarkdown>
            </div>

            {/* Voice controls */}
            <div className="voice-controls">
              <h3>🔊 Listen to Explanation</h3>

              <p>
                Listen to your document explanation in your preferred language.
              </p>

              <div className="voice-buttons">
                <button
                  className="voice-button"
                  onClick={handleSpeak}
                  disabled={isSpeaking && !isPaused}
                >
                  ▶ Play
                </button>

                <button
                  className="voice-button"
                  onClick={isPaused ? handleResume : handlePause}
                  disabled={!isSpeaking}
                >
                  {isPaused ? "▶ Resume" : "⏸ Pause"}
                </button>

                <button
                  className="voice-button"
                  onClick={handleStop}
                  disabled={!isSpeaking}
                >
                  ■ Stop
                </button>
              </div>

              {voiceError && (
                <p className="error-message">{voiceError}</p>
              )}
            </div>
          </section>
        )}

        <section className="features-section">
          <h2>What you'll get</h2>

          <div className="features-grid">
            <div className="feature-card">
              <span>📖</span>
              <h3>Simple summary</h3>
              <p>
                Understand complicated documents in simple language.
              </p>
            </div>

            <div className="feature-card">
              <span>📅</span>
              <h3>Important details</h3>
              <p>
                Find deadlines, amounts and important obligations.
              </p>
            </div>

            <div className="feature-card">
              <span>✓</span>
              <h3>Next steps</h3>
              <p>
                Get a checklist of actions you need to take.
              </p>
            </div>

            <div className="feature-card">
              <span>⚠</span>
              <h3>Risk warnings</h3>
              <p>
                Identify unusual terms that deserve your attention.
              </p>
            </div>
          </div>
        </section>

        <footer className="disclaimer">
          <strong>Important:</strong> DocuEasy AI provides information
          for general understanding only. It does not replace
          professional legal, financial or medical advice.
        </footer>
      </main>
    </div>
  );
}

export default App;
