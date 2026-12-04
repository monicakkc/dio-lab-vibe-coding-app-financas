import { useEffect, useState } from "react";
import type { Page } from "./types";
import { StoreProvider, useStore } from "./lib/store";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Chat } from "./pages/Chat";
import { Transactions } from "./pages/Transactions";
import { Goals } from "./pages/Goals";
import { Reports } from "./pages/Reports";
import { SettingsPage } from "./pages/Settings";
import { Onboarding } from "./pages/Onboarding";

function Shell() {
  const { state } = useStore();
  const [page, setPage] = useState<Page>("inicio");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  if (!state.profile.onboarded) {
    return <Onboarding />;
  }

  return (
    <Layout page={page} onNavigate={setPage}>
      {page === "inicio" && <Dashboard onNavigate={setPage} />}
      {page === "chat" && <Chat />}
      {page === "transacoes" && <Transactions />}
      {page === "metas" && <Goals />}
      {page === "relatorios" && <Reports />}
      {page === "config" && <SettingsPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
