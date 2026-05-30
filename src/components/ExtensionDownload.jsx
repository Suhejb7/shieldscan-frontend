import { BRAND } from "../config/brand";

export function ExtensionDownload() {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/30 px-5 py-4">
      <div>
        <p className="text-sm font-medium text-zinc-200">{BRAND.extensionTitle}</p>
        <p className="text-xs text-zinc-600 mt-0.5">Browser protection while you surf.</p>
      </div>
      <a
        href="/phishguard-extension.zip"
        download
        className="px-4 py-2 rounded-lg bg-red-500 text-white"
      >
        Download Extension
      </a>
    </div>
  );
}
