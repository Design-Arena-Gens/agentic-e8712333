"use client";

import React, { useState, useRef } from "react";

export default function HomePage() {
  const [prompt, setPrompt] = useState("");
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setImageSrc(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || "Failed to generate image");
      }
      const data = await res.json();
      const src = data.type === "base64" ? `data:image/png;base64,${data.image}` : data.image;
      setImageSrc(src);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const form = (e.target as HTMLInputElement).form;
      if (form) form.requestSubmit();
    }
  }

  return (
    <main className="container">
      <h1>AI Image Generator</h1>
      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          placeholder="Describe the image you want..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          aria-label="Prompt"
        />
        <button type="submit" disabled={loading || !prompt.trim()}>
          {loading ? "Generating?" : "Generate"}
        </button>
      </form>
      {error && <p className="error">{error}</p>}
      {imageSrc && (
        <div className="result">
          <img src={imageSrc} alt={prompt} />
          <a
            ref={downloadRef}
            href={imageSrc}
            download={`ai-image-${Date.now()}.png`}
            className="download"
          >
            Download
          </a>
        </div>
      )}
      <footer className="footnote">
        Built for Vercel. Add OPENAI_API_KEY for real AI images.
      </footer>
    </main>
  );
}
