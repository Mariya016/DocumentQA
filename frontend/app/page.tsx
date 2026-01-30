"use client";
import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<string[]>([]);
  const [method, setMethod] = useState<"tfidf" | "embedding">("tfidf");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Upload PDF
  async function uploadFile() {
    if (!file) {
      alert("Please select a file first!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: form,
      });

      const data = await res.json();

      if (res.ok) {
        alert(`File uploaded! ${data.chunks} chunks processed.`);
      } else {
        setError(data.message || "Failed to upload file.");
      }
    } catch (err) {
      setError("Upload failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  // Ask question
  async function askQuestion() {
    if (!question) {
      alert("Please type a question first!");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");
    setCitations([]);

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/ask?question=${encodeURIComponent(
          question
        )}&method=${method}`
      );
      const data = await res.json();

      if (res.ok) {
        setAnswer(data.answer || "");
        setCitations(data.citations || []);
        if (data.error) {
          setError(data.error);
        }
      } else {
        setError(data.error || "Failed to get answer from backend.");
      }
    } catch (err) {
      setError("Failed to fetch. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.container}>
      <h1 style={styles.title}>Document QA System</h1>

      <div style={styles.card}>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <button style={styles.button} onClick={uploadFile} disabled={loading}>
          {loading ? "Uploading..." : "Upload Document"}
        </button>
      </div>

      <div style={styles.card}>
        <input
          style={styles.input}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
        />

        <div style={{ marginBottom: "10px" }}>
          <label style={{ marginRight: "10px" }}>
            <input
              type="radio"
              checked={method === "tfidf"}
              onChange={() => setMethod("tfidf")}
            />{" "}
            TF-IDF
          </label>
          <label>
            <input
              type="radio"
              checked={method === "embedding"}
              onChange={() => setMethod("embedding")}
            />{" "}
            Embedding
          </label>
        </div>

        <button style={styles.button} onClick={askQuestion} disabled={loading}>
          {loading ? "Processing..." : "Ask"}
        </button>
      </div>

      {error && (
        <div style={{ ...styles.card, backgroundColor: "#f87171" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {answer && (
        <div style={styles.answerBox}>
          <h3>Answer:</h3>
          <p>{answer}</p>
          {citations.length > 0 && (
            <>
              <h4>Citations:</h4>
              <ul>
                {citations.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </main>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#0f172a",
    color: "white",
    padding: "40px",
    fontFamily: "Arial",
  },
  title: {
    textAlign: "center",
    marginBottom: "30px",
  },
  card: {
    backgroundColor: "#1e293b",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "20px",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "5px",
    border: "none",
  },
  button: {
    backgroundColor: "#38bdf8",
    color: "black",
    padding: "10px 20px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  answerBox: {
    backgroundColor: "#020617",
    padding: "20px",
    borderRadius: "10px",
  },
};
