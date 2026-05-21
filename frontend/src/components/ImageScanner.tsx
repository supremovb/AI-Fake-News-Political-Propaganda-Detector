"use client";

import { useState, useRef } from "react";
import { analyzeImage, ImageAnalysisResponse, AnalysisResult } from "@/lib/api";
import ResultCard from "@/components/ResultCard";

export default function ImageScanner({ onResult }: { onResult?: (r: AnalysisResult) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImageAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(f);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) {
      setFile(f);
      setResult(null);
      setError(null);
      const reader = new FileReader();
      reader.onload = (ev) => setPreview(ev.target?.result as string);
      reader.readAsDataURL(f);
    }
  }

  async function handleScan() {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeImage(file);
      setResult(data);
      if (data.analysis) onResult?.(data.analysis);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary transition-colors group"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        {preview ? (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Preview"
              className="max-h-64 mx-auto rounded-lg object-contain border border-border"
            />
            <p className="text-xs text-muted">{file?.name} · {((file?.size ?? 0) / 1024).toFixed(1)} KB</p>
            <p className="text-xs text-primary">Click to change image</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-5xl group-hover:scale-110 transition-transform">🖼️</div>
            <p className="text-foreground font-medium">Drop screenshot here or click to upload</p>
            <p className="text-xs text-muted">
              Supports JPEG, PNG, WebP · Max 10 MB
              <br />
              OCR will extract text, then AI analyzes for misinformation
            </p>
          </div>
        )}
      </div>

      {/* Scan Button */}
      <button
        onClick={handleScan}
        disabled={!file || loading}
        className="w-full py-3 rounded-lg bg-primary text-black font-bold tracking-wider hover:bg-primary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "SCANNING IMAGE..." : "SCAN WITH OCR + AI"}
      </button>

      {/* Loading */}
      {loading && (
        <div className="rounded-xl border border-border bg-surface p-6 text-center space-y-2">
          <div className="text-3xl animate-spin-slow inline-block">🔬</div>
          <p className="text-primary font-mono text-sm tracking-widest">
            RUNNING OCR + DEEPFAKE CHECK...
          </p>
          <p className="text-xs text-muted">Step 1: Extract text → Step 2: AI analysis → Step 3: Deepfake detection</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-danger bg-danger-dim p-4 text-danger text-sm">
          🚨 {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* OCR Result */}
          <div className="rounded-xl border border-border bg-surface p-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
              OCR Extracted Text
            </h3>
            {result.ocr.success ? (
              <>
                <p className="text-xs text-muted">{result.ocr.word_count} words extracted</p>
                <div className="bg-surface-alt rounded-lg p-3 max-h-40 overflow-y-auto">
                  <p className="text-sm text-foreground font-mono whitespace-pre-wrap leading-relaxed">
                    {result.ocr.text || "(No text found in image)"}
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-lg border border-warning/40 bg-surface p-3 space-y-1.5">
                <p className="text-sm text-warning font-semibold">⚠ Tesseract OCR not installed</p>
                <p className="text-xs text-muted">
                  To enable image text extraction, install Tesseract:
                </p>
                <ol className="text-xs text-muted list-decimal list-inside space-y-0.5">
                  <li>Download from <span className="text-primary">github.com/UB-Mannheim/tesseract/wiki</span></li>
                  <li>Run the installer (default path is fine)</li>
                  <li>Uncomment <span className="text-primary font-mono">TESSERACT_CMD</span> in <span className="font-mono">backend/.env</span></li>
                  <li>Restart the backend</li>
                </ol>
              </div>
            )}
          </div>

          {/* Deepfake Check */}
          {result.deepfake && (
            <div
              className={`rounded-xl border p-4 space-y-3 ${
                result.deepfake.deepfake_likelihood > 60
                  ? "border-danger bg-danger-dim"
                  : "border-border bg-surface"
              }`}
            >
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                🎭 Deepfake / Manipulation Analysis
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-muted mb-1">Deepfake Likelihood</div>
                  <div
                    className={`text-2xl font-black font-mono ${
                      result.deepfake.deepfake_likelihood > 60
                        ? "text-danger"
                        : result.deepfake.deepfake_likelihood > 30
                        ? "text-warning"
                        : "text-success"
                    }`}
                  >
                    {result.deepfake.deepfake_likelihood}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted mb-1">Authenticity Score</div>
                  <div className="text-2xl font-black font-mono text-success">
                    {result.deepfake.authenticity_score}%
                  </div>
                </div>
              </div>
              {result.deepfake.manipulation_indicators.length > 0 && (
                <div>
                  <div className="text-xs text-muted mb-1">Indicators</div>
                  <ul className="space-y-1">
                    {result.deepfake.manipulation_indicators.map((ind, i) => (
                      <li key={i} className="text-xs text-foreground flex gap-1">
                        <span className="text-danger">›</span> {ind}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* AI Analysis of OCR Text */}
          {result.analysis ? (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted">
                AI Analysis of Extracted Text
              </h3>
              <ResultCard result={result.analysis} />
            </div>
          ) : (
            result.ocr.success && !result.ocr.text && (
              <div className="rounded-xl border border-border bg-surface p-4 text-muted text-sm text-center">
                No text found in image to analyze.
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
