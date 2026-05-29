import { LoadingSpinner } from "./LoadingSpinner";

export function FileScanner({ file, setFile, loading, onSubmit, error }) {
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block text-xs font-medium text-zinc-500 mb-1.5">Outlook .msg file</label>
      <input
        type="file"
        accept=".msg"
        onChange={(e) => {
          const f = e.target.files[0];
          if (f?.name.toLowerCase().endsWith(".msg")) setFile(f);
          else {
            alert("Select a .msg file");
            e.target.value = "";
          }
        }}
        disabled={loading}
        className="input-field p-2 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:bg-emerald-500 file:text-zinc-950 file:text-xs file:font-semibold"
      />
      {file && <p className="text-xs text-emerald-400">{file.name}</p>}
      {error && <div className="alert-error">{error}</div>}
      <button type="submit" disabled={loading || !file} className="btn-primary w-full">
        {loading ? (
          <>
            <LoadingSpinner /> Parsing…
          </>
        ) : (
          "Analyze email file"
        )}
      </button>
    </form>
  );
}
