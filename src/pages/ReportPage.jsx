import { useState } from "react";
import { submitReport } from "../lib/api";
import { LoadingSpinner } from "../components/LoadingSpinner";

const REPORT_TYPES = [
  { value: "link", label: "Suspicious link" },
  { value: "message", label: "Scam message" },
  { value: "email", label: "Phishing email" },
  { value: "other", label: "Other" },
];

export function ReportPage() {
  const [type, setType] = useState("link");
  const [content, setContent] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setError("");
    setSuccess(null);
    try {
      const data = await submitReport({
        type,
        content: content.trim(),
        description: description.trim(),
      });
      if (data.success) {
        setSuccess(data.data?.message || "Thank you — your report was submitted.");
        setContent("");
        setDescription("");
      } else setError(data.error || "Submit failed.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
      <form onSubmit={handleSubmit} className="workspace-input space-y-4 lg:sticky lg:top-6">
        <h2 className="heading-display text-sm text-zinc-300">Submit report</h2>

        {success && <div className="alert-success">{success}</div>}
        {error && <div className="alert-error">{error}</div>}

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={loading}
            className="input-field px-3 py-2"
          >
            {REPORT_TYPES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">
            Content <span className="text-red-400">*</span>
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            required
            disabled={loading}
            className="input-field p-3 resize-y"
            placeholder="URL or message text…"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-500 mb-1.5">Details (optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            disabled={loading}
            className="input-field p-3 resize-y"
            placeholder="How you received it…"
          />
        </div>

        <button type="submit" disabled={loading || !content.trim()} className="btn-primary w-full">
          {loading ? (
            <>
              <LoadingSpinner /> Submitting…
            </>
          ) : (
            "Submit report"
          )}
        </button>
      </form>

      <div className="workspace-output">
        <div className="workspace-output-header">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Why report?
          </span>
        </div>
        <div className="workspace-output-body space-y-4">
          {[
            {
              t: "Protect the community",
              d: "Reports help others recognize repeat scam patterns and malicious domains.",
            },
            {
              t: "Anonymous submission",
              d: "We only store the content you paste — no account required.",
            },
            {
              t: "Works with our scanner",
              d: "Use Analyze for instant risk scores; report when you want to flag something for everyone.",
            },
          ].map((item) => (
            <div key={item.t} className="border-l-2 border-cyan-500/50 pl-4">
              <p className="text-sm font-medium text-zinc-200">{item.t}</p>
              <p className="text-sm text-zinc-500 mt-0.5">{item.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
