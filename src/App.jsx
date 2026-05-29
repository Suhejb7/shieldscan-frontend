import { useEffect, useState } from "react";
import { checkBackendConnection } from "./lib/api";
import { Layout } from "./components/Layout";
import { Footer } from "./components/Footer";
import { DashboardPage } from "./pages/DashboardPage";
import { ScanPage } from "./pages/ScanPage";
import { HistoryPage } from "./pages/HistoryPage";
import { ReportPage } from "./pages/ReportPage";

function App() {
  const [page, setPage] = useState("dashboard");
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const result = await checkBackendConnection();
      if (cancelled) return;
      if (result.data) setHealth(result.data);
      else if (result.error) console.warn("Health check:", result.error);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Layout page={page} onPageChange={setPage} health={health}>
      {page === "dashboard" && (
        <DashboardPage health={health} onNavigate={setPage} />
      )}
      {page === "scan" && <ScanPage />}
      {page === "history" && <HistoryPage />}
      {page === "report" && <ReportPage />}
      <Footer />
    </Layout>
  );
}

export default App;
