
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("English");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState("");

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");
    setAnalysis("");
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
      setLoading(true);
      setError("");
      setAnalysis("");

      const formData = new FormData();

      formData.append("document", file);
      formData.append("language", language.trim());

      const response = await fetch(
        "http://localhost:3000/api/documents/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Document analysis failed."
        );
      }

      if (!data.analysis) {
        throw new Error("No analysis was returned. Please try again.");
      }

      setAnalysis(data.analysis);

    } catch (error) {
      setError(
        error.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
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
              PDF, JPG, PNG or WebP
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
                  setFile(null);
                  setError("");
                  setAnalysis("");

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
