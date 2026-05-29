import { useState } from "react";
import { scanText, scanFile } from "../lib/api";
import { TextScanner } from "../components/TextScanner";
import { FileScanner } from "../components/FileScanner";
import { ResultCard } from "../components/ResultCard";
import { MsgResultCard } from "../components/MsgResultCard";
import { ExtensionDownload } from "../components/ExtensionDownload";
import { ScanModeTabs } from "../components/ScanModeTabs";
import { ScanningOverlay } from "../components/ScanningOverlay";
import { ScanWorkspaceEmpty } from "../components/ScanWorkspaceEmpty";

const URL_PLACEHOLDER = "https://example.com/suspicious-link";
const MESSAGE_PLACEHOLDER = "Paste SMS, WhatsApp, email body, or job offer text...";

export function ScanPage() {
  const [channel, setChannel] = useState("text");
  const [scanMode, setScanMode] = useState("url");
  const [urlText, setUrlText] = useState("");
  const [messageText, setMessageText] = useState("");
  const [file, setFile] = useState(null);

  const [textResult, setTextResult] = useState(null);
  const [fileResult, setFileResult] = useState(null);
  const [textLoading, setTextLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [textError, setTextError] = useState("");
  const [fileError, setFileError] = useState("");
  const [textHasScanned, setTextHasScanned] = useState(false);
  const [fileHasScanned, setFileHasScanned] = useState(false);

  const activeText = scanMode === "url" ? urlText : messageText;
  const setActiveText = scanMode === "url" ? setUrlText : setMessageText;
  const loading = channel === "text" ? textLoading : fileLoading;
  const hasOutput =
    channel === "text"
      ? textHasScanned && (textResult || textError || textLoading)
      : fileHasScanned && (fileResult || fileError || fileLoading);

  const handleTextScan = async (e) => {
    e.preventDefault();
    if (!activeText.trim()) return;
    setTextLoading(true);
    setTextError("");
    setTextHasScanned(true);
    setTextResult(null);
    try {
      const data = await scanText(activeText.trim(), scanMode);
      if (data.success === false) setTextError(data.error || "Scan failed.");
      else if (data.data) setTextResult(data.data);
      else setTextError("Unexpected response from server.");
    } catch (err) {
      setTextError(err.message || "Could not reach the safety scanner.");
    } finally {
      setTextLoading(false);
    }
  };

  const handleFileScan = async (e) => {
    e.preventDefault();
    if (!file) return;
    setFileLoading(true);
    setFileError("");
    setFileHasScanned(true);
    setFileResult(null);
    try {
      const data = await scanFile(file);
      if (data.success === false) setFileError(data.error || "Scan failed.");
      else if (data.data) setFileResult(data.data);
      else setFileError("Unexpected response from server.");
    } catch (err) {
      setFileError(err.message || "Could not reach the safety scanner.");
    } finally {
      setFileLoading(false);
    }
  };

  const handleModeChange = (mode) => {
    setScanMode(mode);
    setTextError("");
    setTextHasScanned(false);
    setTextResult(null);
  };

  const switchChannel = (ch) => {
    setChannel(ch);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="stat-tile">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold">Engine</p>
          <p className="text-sm font-medium text-zinc-200 mt-1">Hybrid detection</p>
        </div>
        <div className="stat-tile">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold">Scoring</p>
          <p className="text-sm font-medium text-zinc-200 mt-1">100% rule-based</p>
        </div>
        <div className="stat-tile">
          <p className="text-[10px] uppercase tracking-wider text-zinc-600 font-semibold">Modes</p>
          <p className="text-sm font-medium text-zinc-200 mt-1">URL · Message · .msg</p>
        </div>
      </div>

      {/* Channel: text vs file */}
      <div className="flex gap-2 border-b border-zinc-800 pb-0">
        {[
          { id: "text", label: "Text & URL" },
          { id: "file", label: "Email file (.msg)" },
        ].map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => switchChannel(ch.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              channel === ch.id
                ? "border-cyan-500 text-cyan-400"
                : "border-transparent text-zinc-600 hover:text-zinc-400"
            }`}
          >
            {ch.label}
          </button>
        ))}
      </div>

      {/* Split workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 lg:gap-6">
        {/* INPUT — left */}
        <div className="lg:col-span-2 workspace-input">
          <h2 className="heading-display text-sm text-zinc-300 mb-4">
            {channel === "text" ? "Input" : "Upload"}
          </h2>

          {channel === "text" ? (
            <>
              <ScanModeTabs mode={scanMode} onChange={handleModeChange} />
              <TextScanner
                text={activeText}
                setText={setActiveText}
                loading={textLoading}
                onSubmit={handleTextScan}
                error={textError}
                label={scanMode === "url" ? "URL or link" : "Message content"}
                placeholder={scanMode === "url" ? URL_PLACEHOLDER : MESSAGE_PLACEHOLDER}
                buttonLabel={scanMode === "url" ? "Analyze URL" : "Analyze message"}
                hint="Processed in real time. Nothing stored permanently."
              />
            </>
          ) : (
            <FileScanner
              file={file}
              setFile={setFile}
              loading={fileLoading}
              onSubmit={handleFileScan}
              error={fileError}
            />
          )}
        </div>

        {/* OUTPUT — right */}
        <div className="lg:col-span-3 workspace-output">
          <div className="workspace-output-header">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Analysis output
            </span>
            {loading && (
              <span className="text-xs text-cyan-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse-live" />
                Scanning…
              </span>
            )}
          </div>

          <div className="workspace-output-body">
            {channel === "text" && textLoading && (
              <ScanningOverlay active label="Running threat analysis…" />
            )}
            {channel === "file" && fileLoading && (
              <ScanningOverlay active label="Parsing .msg file…" />
            )}

            {channel === "text" && !textLoading && textHasScanned && textResult && (
              <ResultCard result={textResult} />
            )}
            {channel === "text" && !textLoading && textHasScanned && textError && !textResult && (
              <div className="alert-error">{textError}</div>
            )}
            {channel === "file" && !fileLoading && fileHasScanned && fileResult && (
              <MsgResultCard result={fileResult} />
            )}
            {channel === "file" && !fileLoading && fileHasScanned && fileError && !fileResult && (
              <div className="alert-error">{fileError}</div>
            )}

            {!loading &&
              !(
                (channel === "text" && textHasScanned && (textResult || textError)) ||
                (channel === "file" && fileHasScanned && (fileResult || fileError))
              ) && <ScanWorkspaceEmpty />}
          </div>
        </div>
      </div>

      <ExtensionDownload />
    </div>
  );
}
