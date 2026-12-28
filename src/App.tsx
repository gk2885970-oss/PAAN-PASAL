import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AppProvider } from './hooks/useApp';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NewSale from './pages/NewSale';
import Khata from './pages/Khata';
import ReceivePayment from './pages/ReceivePayment';
import History from './pages/History';
import Reports from './pages/Reports';
import Backup from './pages/Backup';
import Settings from './pages/Settings';
import More from './pages/More';

function ProtectedApp() {
  const { user, loading, configured } = useAuth();

  if (loading) {
    return (
      <div className="min-h-full flex items-center justify-center bg-cream-100">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  // If Supabase not configured, allow offline-only mode (no login gate)
  if (configured && !user) {
    return <Login />;
  }

  return (
    <AppProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sale" element={<NewSale />} />
          <Route path="/khata" element={<Khata />} />
          <Route path="/payment" element={<ReceivePayment />} />
          <Route path="/history" element={<History />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/backup" element={<Backup />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/more" element={<More />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ProtectedApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
