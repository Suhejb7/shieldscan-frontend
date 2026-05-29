import { ScanResultPanel } from "./ScanResultPanel";

/** Text/URL/message scan results — uses new backend fields via ScanResultPanel */
export function ResultCard({ result }) {
  if (!result) return null;
  return <ScanResultPanel result={result} />;
}
