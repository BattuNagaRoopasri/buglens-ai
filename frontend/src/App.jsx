
          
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

const apiUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

function formatReply(content) {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return blocks.map((block, index) => {
    if (block.startsWith("```")) {
      const lines = block.split("\n");
      const language = lines[0].replace("```", "").trim();
      const code = lines.slice(1).join("\n").replace(/```$/, "");

      return (
        <div key={index} style={styles.codeBlock}>
          {language && <small style={styles.codeLanguage}>{language}</small>}
          <pre style={styles.codeText}>{code}</pre>
        </div>
      );
    }

    return block.split("\n").map((line, lineIndex) => {
      const trimmed = line.trim();

      if (!trimmed) return <div key={`${index}-${lineIndex}`} style={{ height: 7 }} />;

      if (trimmed.startsWith("### ")) {
        return <h4 key={`${index}-${lineIndex}`} style={styles.replyHeading}>{trimmed.slice(4)}</h4>;
      }

      if (trimmed.startsWith("## ")) {
        return <h3 key={`${index}-${lineIndex}`} style={styles.replyHeading}>{trimmed.slice(3)}</h3>;
      }

      if (trimmed.startsWith("# ")) {
        return <h3 key={`${index}-${lineIndex}`} style={styles.replyHeading}>{trimmed.slice(2)}</h3>;
      }

      if (/^[-*]\s/.test(trimmed)) {
        return <div key={`${index}-${lineIndex}`} style={styles.replyLine}>• {trimmed.slice(2)}</div>;
      }

      if (/^\d+\.\s/.test(trimmed)) {
        return <div key={`${index}-${lineIndex}`} style={styles.replyLine}>{trimmed}</div>;
      }

      if (/^---+$/.test(trimmed)) {
        return <hr key={`${index}-${lineIndex}`} />;
      }

      return <p key={`${index}-${lineIndex}`} style={styles.replyLine}>{trimmed}</p>;
    });
  });
}

function App() {
  const [language, setLanguage] = useState("JavaScript");
  const [code, setCode] = useState(languageSamples.JavaScript);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [includeCode, setIncludeCode] = useState(true);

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
      const response = await fetch(`${apiUrl}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Analysis failed");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  const clearCode = () => {
    setCode("");
    setResult(null);
    setError("");
  };

  const sendMessage = async (event) => {
    event?.preventDefault();

    const question = chatInput.trim();

    if (!question || chatLoading) return;

    const userMessage = {
      role: "user",
      content: question
    };

    setMessages((previous) => [...previous, userMessage]);
    setChatInput("");
    setChatError("");
    setChatLoading(true);

    try {
      const response = await fetch(`${apiUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          language,
          code: includeCode ? code : ""
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to get AI response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply || "Sorry, I couldn't generate a response."
        }
      ]);
    } catch (err) {
      setChatError(err.message || "Unable to connect to BugLens AI.");
    } finally {
      setChatLoading(false);
    }
  };

  const clearChat = () => {
    if (chatLoading) return;
    setMessages([]);
    setChatError("");
    setChatInput("");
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
                  <option key={item} value={item}>{item}</option>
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
                  <span>{result.language || language} · Total Issues Found</span>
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
                            Line {bug.line ?? "N/A"}, Column {bug.column ?? "N/A"}
                          </span>
                        </div>
                        <p>{bug.message}</p>
                        {bug.rule && <small>Rule: {bug.rule}</small>}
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

        {/* ASK BUGLENS AI CHATBOT */}
        <section style={styles.chatCard}>
          <div style={styles.chatHeader}>
            <div style={styles.chatBrand}>
              <div style={styles.botIcon}>AI</div>
              <div>
                <h2 style={styles.chatTitle}>Ask BugLens AI</h2>
                <p style={styles.chatSubtitle}>Your personal coding assistant</p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearChat}
              disabled={chatLoading}
              style={styles.clearChatButton}
            >
              Clear Chat
            </button>
          </div>

          <div style={styles.chatMessages}>
            {messages.length === 0 ? (
              <div style={styles.welcome}>
                <div style={styles.welcomeIcon}>✦</div>
                <h3>How can I help you today?</h3>
                <p>
                  Ask me about programming, debugging, code optimization
                  or your current code.
                </p>

                <div style={styles.suggestions}>
                  {[
                    "Explain my code",
                    "Find possible bugs",
                    "How can I improve my code?",
                    "Explain this programming concept"
                  ].map((suggestion) => (
                    <button
                      type="button"
                      key={suggestion}
                      style={styles.suggestionButton}
                      onClick={() => setChatInput(suggestion)}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  style={{
                    ...styles.messageRow,
                    justifyContent:
                      message.role === "user" ? "flex-end" : "flex-start"
                  }}
                >
                  <div
                    style={{
                      ...styles.messageBubble,
                      ...(message.role === "user"
                        ? styles.userBubble
                        : styles.aiBubble)
                    }}
                  >
                    {message.role === "assistant" && (
                      <strong style={styles.aiLabel}>BugLens AI</strong>
                    )}
                    <div style={styles.messageContent}>
                      {message.role === "assistant"
                        ? formatReply(message.content)
                        : message.content}
                    </div>
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div style={styles.typing}>
                <span className="status-dot"></span>
                BugLens AI is thinking...
              </div>
            )}
          </div>

          {chatError && (
            <div style={styles.chatError}>
              {chatError}
            </div>
          )}

          <form onSubmit={sendMessage} style={styles.chatForm}>
            <label style={styles.includeCode}>
              <input
                type="checkbox"
                checked={includeCode}
                onChange={(event) => setIncludeCode(event.target.checked)}
              />
              Include current editor code ({language})
            </label>

            <textarea
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(event);
                }
              }}
              placeholder="Ask anything about programming..."
              rows={3}
              disabled={chatLoading}
              style={styles.chatInput}
            />

            <div style={styles.chatFooter}>
              <span style={styles.chatHint}>Enter to send · Shift + Enter for new line</span>
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                style={{
                  ...styles.sendButton,
                  opacity: chatLoading || !chatInput.trim() ? 0.55 : 1
                }}
              >
                {chatLoading ? "Thinking..." : "Send →"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <footer className="footer">
        Built with React, FastAPI and Groq AI
        <br />
        BugLens AI © 2026
      </footer>
    </div>
  );
}

const styles = {
  chatCard: {
    marginTop: "32px",
    background: "#ffffff",
    color: "#172033",
    border: "1px solid #e2e8f0",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 8px 30px rgba(0,0,0,0.06)"
  },
  chatHeader: {
    padding: "18px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    borderBottom: "1px solid #e5e7eb",
    flexWrap: "wrap"
  },
  chatBrand: {
    display: "flex",
    alignItems: "center",
    gap: "12px"
  },
  botIcon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "#2563eb",
    color: "#ffffff",
    display: "grid",
    placeItems: "center",
    fontWeight: "bold"
  },
  chatTitle: {
    margin: 0,
    fontSize: "19px"
  },
  chatSubtitle: {
    margin: "4px 0 0",
    color: "#64748b",
    fontSize: "12px"
  },
  clearChatButton: {
    background: "#f1f5f9",
    color: "#334155",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "9px 12px",
    cursor: "pointer"
  },
  chatMessages: {
    minHeight: "250px",
    maxHeight: "520px",
    overflowY: "auto",
    padding: "18px",
    background: "#f8fafc"
  },
  welcome: {
    textAlign: "center",
    maxWidth: "450px",
    margin: "25px auto"
  },
  welcomeIcon: {
    fontSize: "34px",
    color: "#2563eb"
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    justifyContent: "center",
    marginTop: "18px"
  },
  suggestionButton: {
    padding: "9px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    background: "#ffffff",
    color: "#334155",
    cursor: "pointer",
    fontSize: "12px"
  },
  messageRow: {
    display: "flex",
    marginBottom: "16px"
  },
  messageBubble: {
    maxWidth: "90%",
    padding: "13px 15px",
    borderRadius: "13px",
    lineHeight: 1.6,
    overflowWrap: "anywhere",
    fontSize: "14px"
  },
  userBubble: {
    background: "#2563eb",
    color: "#ffffff",
    borderBottomRightRadius: "3px"
  },
  aiBubble: {
    background: "#ffffff",
    color: "#1e293b",
    border: "1px solid #e2e8f0",
    borderBottomLeftRadius: "3px"
  },
  aiLabel: {
    display: "block",
    color: "#2563eb",
    marginBottom: "8px"
  },
  messageContent: {
    whiteSpace: "normal"
  },
  replyHeading: {
    fontSize: "16px",
    margin: "10px 0",
    color: "inherit"
  },
  replyLine: {
    margin: "5px 0",
    whiteSpace: "pre-wrap"
  },
  codeBlock: {
    background: "#0f172a",
    color: "#e2e8f0",
    padding: "12px",
    borderRadius: "8px",
    margin: "10px 0",
    overflowX: "auto"
  },
  codeLanguage: {
    color: "#93c5fd",
    display: "block",
    marginBottom: "8px"
  },
  codeText: {
    margin: 0,
    whiteSpace: "pre",
    fontSize: "12px"
  },
  typing: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#64748b",
    fontSize: "13px"
  },
  chatError: {
    padding: "10px 16px",
    color: "#b91c1c",
    background: "#fef2f2",
    fontSize: "13px"
  },
  chatForm: {
    padding: "15px",
    borderTop: "1px solid #e5e7eb"
  },
  includeCode: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    color: "#475569",
    marginBottom: "12px"
  },
  chatInput: {
    boxSizing: "border-box",
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    resize: "vertical",
    fontFamily: "inherit",
    fontSize: "14px",
    outlineColor: "#2563eb"
  },
  chatFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    marginTop: "10px",
    flexWrap: "wrap"
  },
  chatHint: {
    color: "#94a3b8",
    fontSize: "11px"
  },
  sendButton: {
    background: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "9px",
    padding: "11px 20px",
    fontWeight: "bold",
    cursor: "pointer"
  }
};

export default App;
