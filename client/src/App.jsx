import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';

import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AIGeneratorModal from './components/ai/AIGeneratorModal';

import Dashboard from './pages/Dashboard';
import LeadDiscovery from './pages/LeadDiscovery';
import UploadCSV from './pages/UploadCSV';
import Contacts from './pages/Contacts';
import AIClassification from './pages/AIClassification';
import Campaigns from './pages/Campaigns';
import Templates from './pages/Templates';
import SendEmail from './pages/SendEmail';
import Reports from './pages/Reports';
import Analytics from './pages/Analytics';
import Automation from './pages/Automation';
import EmailHistory from './pages/EmailHistory';
import Settings from './pages/Settings';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import PublicInfo from './pages/PublicInfo';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function ContactSearch() {
  const { search } = useLocation();
  return <Contacts key={search} initialSearch={new URLSearchParams(search).get('q') || ''} />;
}

const DashboardLayout = () => {
  const { user } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        onOpenAIGenerator={() => setIsAIGeneratorOpen(true)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Navbar
          onOpenSidebar={() => setIsMobileOpen(true)}
          globalSearch={globalSearch}
          setGlobalSearch={setGlobalSearch}
        />

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard onOpenAIGenerator={() => setIsAIGeneratorOpen(true)} />} />
            <Route path="/lead-discovery" element={<LeadDiscovery />} />
            <Route path="/upload-csv" element={<UploadCSV />} />
            <Route path="/contacts" element={<ContactSearch />} />
            <Route path="/ai-classification" element={<AIClassification />} />
            <Route path="/campaigns" element={<Campaigns onOpenAIGenerator={() => setIsAIGeneratorOpen(true)} />} />
            <Route path="/templates" element={<Templates onOpenAIGenerator={() => setIsAIGeneratorOpen(true)} />} />
            <Route path="/email-history" element={<EmailHistory />} />
            <Route path="/send-email" element={<SendEmail onOpenAIGenerator={() => setIsAIGeneratorOpen(true)} />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/automation" element={<Automation />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={user.role === 'Admin' ? <AdminPanel /> : <Navigate to="/" replace />} />
            <Route path="/profile" element={<Profile />} />

            <Route path="*" element={<Navigate to="/" replace />} />
            {/* Legacy route fallbacks */}
            <Route path="/leads" element={<Navigate to="/contacts" replace />} />
            <Route path="/lead-finder" element={<Navigate to="/lead-discovery" replace />} />
            <Route path="/emails" element={<Navigate to="/send-email" replace />} />
            <Route path="/followups" element={<Navigate to="/automation" replace />} />
          </Routes>
        </main>
      </div>

      <AIGeneratorModal
        isOpen={isAIGeneratorOpen}
        onClose={() => setIsAIGeneratorOpen(false)}
      />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#0f172a',
                color: '#fff',
                borderRadius: '12px',
                border: '1px solid #334155',
                fontSize: '12px',
              },
            }}
          />
          <Routes>
            <Route path="/about" element={<PublicInfo />} />
            <Route path="/privacy" element={<PublicInfo privacy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/*" element={<DashboardLayout />} />
            </Route>
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
