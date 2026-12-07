import { useState } from "react";

function App() {
  const [code, setCode] = useState(
    `function calculateTotal(price, quantity) {
  let total = price + quantity;
  console.log(total)
  return total;
}`
  );

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter some JavaScript code.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const apiUrl =
        import.meta.env.VITE_API_URL || "http://localhost:8000";

      const response = await fetch(`${apiUrl}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code,
          language: "JavaScript",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearCode = () => {
    setCode("");
    setResult(null);
    setError("");
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">B</span>
          <span>BugLens <span className="highlight">AI</span></span>
        </div>
        <span className="status">
          <span className="status-dot"></span>
          Code Analyzer
        </span>
      </header>

      <main className="main-container">
        <section className="hero">
          <span className="tag">SMART CODE ANALYSIS</span>
          <h1>
            Find Bugs Before
            <br />
            They Find You.
          </h1>
          <p>
            Analyze your JavaScript code, detect potential issues,
            and make your code cleaner with BugLens AI.
          </p>
        </section>

        <section className="editor-card">
          <div className="editor-header">
            <div>
              <span className="editor-title">Code Editor</span>
              <span className="language">JavaScript</span>
            </div>
            <button className="clear-btn" onClick={clearCode}>
              Clear
            </button>
          </div>

          <textarea
            className="code-editor"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Paste your JavaScript code here..."
            spellCheck="false"
          />

          <div className="editor-footer">
            <span>{code.split("\n").length} lines</span>
            <button
              className="analyze-btn"
              onClick={analyzeCode}
              disabled={loading}
            >
              {loading ? "Analyzing..." : "Analyze Code →"}
            </button>
          </div>
        </section>

        {error && (
          <div className="error-box">
            <strong>Analysis Error</strong>
            <p>{error}</p>
          </div>
        )}

        {result && (
          <section className="results-card">
            <h2>Analysis Results</h2>

            {result.success ? (
              <>
                <div className="result-summary">
                  <span>Total Issues Found</span>
                  <strong>{result.total_issues}</strong>
                </div>

                {result.bugs.length === 0 ? (
                  <p className="success-message">
                    No issues found. Your code looks clean!
                  </p>
                ) : (
                  <div className="issues-list">
                    {result.bugs.map((bug, index) => (
                      <div className="issue" key={index}>
                        <div className="issue-top">
                          <strong>{bug.type}</strong>
                          <span>
                            Line {bug.line ?? "N/A"}, Column{" "}
                            {bug.column ?? "N/A"}
                          </span>
                        </div>
                        <p>{bug.message}</p>
                        {bug.rule && (
                          <small>Rule: {bug.rule}</small>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p className="error-text">
                {result.error || "Something went wrong."}
              </p>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        Built with React, FastAPI and ESLint
        <br />
        BugLens AI © 2026
      </footer>
    </div>
  );
}

export default App;
