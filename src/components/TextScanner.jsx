import { LoadingSpinner } from "./LoadingSpinner";

export function TextScanner({
  text,
  setText,
  loading,
  onSubmit,
  error,
  label,
  placeholder,
  buttonLabel = "Analyze",
  hint,
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-zinc-500 mb-1.5">{label}</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          rows={6}
          disabled={loading}
          className="input-field p-3 font-mono text-[13px] resize-none"
        />
      </div>
      {hint && <p className="text-[11px] text-zinc-600">{hint}</p>}
      {error && <div className="alert-error">{error}</div>}
      <button type="submit" disabled={loading || !text.trim()} className="btn-primary w-full">
        {loading ? (
          <>
            <LoadingSpinner /> Running…
          </>
        ) : (
          buttonLabel
        )}
      </button>
    </form>
  );
}
