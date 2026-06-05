import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { useAuth } from './hooks/useAuth.js';

const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx'));
const InvestmentsPage = lazy(() => import('./pages/InvestmentsPage.jsx'));
const ReferralsPage = lazy(() => import('./pages/ReferralsPage.jsx'));

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-loader">Loading</div>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-loader">Loading</div>;
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/auth"
        element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="investments" element={<InvestmentsPage />} />
        <Route path="referrals" element={<ReferralsPage />} />
      </Route>
    </Routes>
  );
}
