
import { useState } from "react";

const languageSamples = {
  JavaScript: `function calculateTotal(price, quantity) {
  let total = price + quantity;
  console.log(total)
  return total;
}`,

  Python: `def calculate_total(price, quantity):
    total = price + quantity
    print(total)
    return total`,

  Java: `public class Main {
    public static void main(String[] args) {
        int price = 100;
        int quantity = 5;
        int total = price + quantity;
        System.out.println(total);
    }
}`,

  C: `#include <stdio.h>

int main() {
    int price = 100;
    int quantity = 5;
    int total = price + quantity;
    printf("%d", total);
    return 0;
}`,

  "C++": `#include <iostream>
using namespace std;

int main() {
    int price = 100;
    int quantity = 5;
    int total = price + quantity;
    cout << total;
    return 0;
}`
};

function App() {
  const [language, setLanguage] = useState("JavaScript");
  const [code, setCode] = useState(languageSamples.JavaScript);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;

    setLanguage(selectedLanguage);
    setCode(languageSamples[selectedLanguage]);
    setResult(null);
    setError("");
  };

  const analyzeCode = async () => {
    if (!code.trim()) {
      setError("Please enter some code.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const apiUrl = (
        import.meta.env.VITE_API_URL || "http://localhost:8000"
      ).replace(/\/+$/, "");

      const response = await fetch(`${apiUrl}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code,
          language: language,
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
          <span>
            BugLens <span className="highlight">AI</span>
          </span>
        </div>

        <span className="status">
          <span className="status-dot"></span>
          Multi-Language Analyzer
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
            Analyze your code across multiple programming
            languages, detect potential issues, and improve
            your code with BugLens AI.
          </p>
        </section>

        <section className="editor-card">
          <div className="editor-header">
            <div>
              <span className="editor-title">Code Editor</span>

              <select
                className="language"
                value={language}
                onChange={handleLanguageChange}
                disabled={loading}
                aria-label="Select programming language"
              >
                {Object.keys(languageSamples).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <button className="clear-btn" onClick={clearCode}>
              Clear
            </button>
          </div>

          <textarea
            className="code-editor"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder={`Paste your ${language} code here...`}
            spellCheck="false"
            autoCapitalize="off"
            autoCorrect="off"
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
                  <span>
                    {result.language || language} · Total Issues Found
                  </span>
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
        Built with React, FastAPI and multiple code analysis tools
        <br />
        BugLens AI © 2026
      </footer>
    </div>
  );
}

export default App;

