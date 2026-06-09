"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!file) {
      alert("Please upload a resume PDF");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult("");

      const formData = new FormData();

      formData.append("resume", file);
      formData.append("jobDescription", jobDescription);

      const response = await fetch("/api/review", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setResult(data.result);
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };
  const handleReset = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setJobDescription("");
    setResult("");
    setError("");
  };

  return (
    <main className="min-h-screen bg-slate-50 text-amber-950">
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-900">
            AI Resume Reviewer
          </h1>

          <p className="text-slate-500 mt-4 text-lg">
            ATS Analysis • Job Match Evaluation • Hiring Insights
          </p>
        </div>

        {/* Upload Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-lg mb-4">Upload Resume</h2>

            <input
              type="file"
              accept=".pdf"
              ref={fileInputRef}
              onChange={(e) => {
                if (e.target.files?.[0]) {
                  setFile(e.target.files[0]);
                }
              }}
              className="w-full cursor-pointer"
            />

            {file && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg text-green-700">
                📄 {file.name}
              </div>
            )}
          </div>

          <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <h2 className="font-semibold text-lg mb-4">
              Job Description (Optional)
            </h2>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job description here..."
              className="w-full h-40 border rounded-xl p-4 resize-none"
            />
          </div>
        </div>

        {/* Button */}
        <div className="text-center mb-8">
          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="bg-black text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? "Analyzing Resume..." : "✨ Analyze Resume"}
          </button>
          <button
            onClick={handleReset}
            disabled={loading}
            className="bg-black text-white px-8 py-3 rounded-xl hover:bg-gray-800 transition disabled:opacity-50 ml-4"
          >
            {loading ? "Resetting..." : "Reset"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="bg-white border rounded-2xl shadow-sm p-8">
            <div className="prose prose-slate max-w-none">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
