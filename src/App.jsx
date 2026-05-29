import { useEffect, useState } from "react";
import { fetchHealth } from "./lib/api";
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
      try {
        const data = await fetchHealth();
        if (!cancelled) setHealth(data);
      } catch (err) {
        console.warn("Health check failed:", err.message);
      }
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
