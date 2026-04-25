"use client";

import { useState } from "react";

export default function Home() {
  const [pdfText, setPdfText] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // 📄 Upload PDF
  const handleUpload = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setUploading(true);
    setAnswer("");
    setPdfText("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setAnswer(data.error || "Failed to upload PDF.");
        return;
      }

      setPdfText(data.text || "");
      setAnswer("PDF uploaded successfully. Ask a question now.");
    } catch (err) {
      setAnswer("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // 🤖 Ask AI
  const askAI = async () => {
    if (!question.trim()) return;
    if (!pdfText.trim()) {
      setAnswer("Please upload a PDF first.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          pdfText, // ✅ MUST BE SENT
        }),
      });

      const data = await res.json();

      setAnswer(data.answer || "No answer returned.");
    } catch (err) {
      setAnswer("Error occurred");
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: "40px", color: "white" }}>
      <h1>AI Study Assistant</h1>

      {/* 📂 Upload */}
      <input
        type="file"
        accept="application/pdf"
        onChange={handleUpload}
        disabled={uploading}
      />
      {uploading ? <p>Uploading PDF...</p> : null}

      <br />

      {/* ❓ Question */}
      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Ask about PDF..."
        style={{ width: "60%", padding: "10px" }}
      />

      <button onClick={askAI}>
        {loading ? "Loading..." : "Ask AI"}
      </button>

      <br /><br />

      {/* 📢 Answer */}
      <div style={{ background: "#222", padding: "20px" }}>
        {answer}
      </div>
    </div>
  );
}