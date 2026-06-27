import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthStore } from './stores/authStore';
import AppShell from './components/AppShell';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import AgentsListPage from './pages/agents/AgentsListPage';
import AgentBuilderPage from './pages/agents/AgentBuilderPage';
import CampaignsListPage from './pages/campaigns/CampaignsListPage';
import CampaignDetailPage from './pages/campaigns/CampaignDetailPage';
import CampaignCreatePage from './pages/campaigns/CampaignCreatePage';
import BatchesListPage from './pages/batches/BatchesListPage';
import BatchDetailPage from './pages/batches/BatchDetailPage';
import BatchCreatePage from './pages/batches/BatchCreatePage';
import CallsListPage from './pages/calls/CallsListPage';
import CallDetailPage from './pages/calls/CallDetailPage';
import NumbersPage from './pages/numbers/NumbersPage';
import SettingsPage from './pages/settings/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const { user, checkAuth } = useAuthStore();
  const location = useLocation();

  // Check authentication on app load
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Define protected routes
  const protectedRoutes = [
    '/dashboard',
    '/agents',
    '/agents/new',
    '/agents/:agentId',
    '/campaigns',
    '/campaigns/new',
    '/campaigns/:campaignId',
    '/batches',
    '/batches/new',
    '/batches/:batchId',
    '/calls',
    '/calls/:callId',
    '/numbers',
    '/settings',
    '/settings/providers',
    '/settings/ai-services',
    '/settings/storage',
    '/settings/team',
  ];

  // Check if current route is protected
  const isProtectedRoute = protectedRoutes.some((route) => {
    if (route.endsWith('*')) {
      return location.pathname.startsWith(route.slice(0, -1));
    }
    if (route.includes(':')) {
      const routePattern = route.replace(/:\w+/g, '[^/]+');
      const regex = new RegExp(`^${routePattern}$`);
      return regex.test(location.pathname);
    }
    return location.pathname === route;
  });

  // Check if current route is auth route
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';

  // If user is authenticated and trying to access auth routes, redirect to dashboard
  if (user && isAuthRoute) {
    return <Navigate to="/dashboard" replace />;
  }

  // If user is not authenticated and trying to access protected routes, redirect to login
  if (!user && isProtectedRoute) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {user ? (
          <AppShell>
            <Routes>
              {/* Dashboard */}
              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Agents */}
              <Route path="/agents" element={<AgentsListPage />} />
              <Route path="/agents/new" element={<AgentBuilderPage />} />
              <Route path="/agents/:agentId/*" element={<AgentBuilderPage />} />

              {/* Campaigns */}
              <Route path="/campaigns" element={<CampaignsListPage />} />
              <Route path="/campaigns/new" element={<CampaignCreatePage />} />
              <Route path="/campaigns/:campaignId/*" element={<CampaignDetailPage />} />

              {/* Batches */}
              <Route path="/batches" element={<BatchesListPage />} />
              <Route path="/batches/new" element={<BatchCreatePage />} />
              <Route path="/batches/:batchId/*" element={<BatchDetailPage />} />

              {/* Calls */}
              <Route path="/calls" element={<CallsListPage />} />
              <Route path="/calls/:callId" element={<CallDetailPage />} />

              {/* Numbers */}
              <Route path="/numbers" element={<NumbersPage />} />

              {/* Settings */}
              <Route path="/settings/*" element={<SettingsPage />} />

              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </AppShell>
        ) : (
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default App;
