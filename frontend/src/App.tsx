import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { TemplatesPage } from "./features/templates/TemplatesPage";
import { TransactionsPage } from "./features/transactions/TransactionsPage";
import { DashboardsPage } from "./features/dashboards/DashboardsPage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboards" replace />} />
        <Route path="/dashboards" element={<DashboardsPage />} />
        <Route path="/movimientos" element={<TransactionsPage />} />
        <Route path="/tipos" element={<TemplatesPage />} />
        <Route path="*" element={<Navigate to="/dashboards" replace />} />
      </Routes>
    </Layout>
  );
}
