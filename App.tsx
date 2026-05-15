
import React, { useState, useEffect } from 'react';
import * as RouterDOM from 'react-router-dom';
import { User, SubscriptionType } from './types';
import { getStoredUser, saveStoredUser, registerGlobalUser } from './services/mockData';
import Login from './views/Login';
import Signup from './views/Signup';
import Dashboard from './views/Dashboard';
import Subscription from './views/Subscription';
import SecretAdmin from './views/SecretAdmin';
import AppCreation from './views/AppCreation';
import AuditWorkspace from './views/AuditWorkspace';
import AppLogin from './views/AppLogin';
import AppSignup from './views/AppSignup';
import AuditForm from './views/AuditForm';
import AuditEditForm from './views/AuditEditForm';
import AuditReportDetail from './views/AuditReportDetail';
import ChatRoomWrapper from './views/chat/ChatRoomWrapper';
import AppSubscription from './views/AppSubscription';
import Profile from './views/Profile';
import AppProfile from './views/AppProfile';
import AppJoin from './views/AppJoin';
import FirmDashboard from './views/FirmDashboard';
import FirmCreateForm from './views/FirmCreateForm';
import FirmRequestList from './views/FirmRequestList';
import FirmRequestDetail from './views/FirmRequestDetail';
import StudentDashboard from './views/StudentDashboard';
import StudentWorkList from './views/StudentWorkList';
import AuditExecutionForm from './views/AuditExecutionForm';
import Layout from './components/Layout';

const { HashRouter: Router, Routes, Route, Navigate, Outlet } = RouterDOM;

const PlatformLayout = ({ user, onLogout }: { user: User | null, onLogout: () => void }) => {
  if (!user) return <Navigate to="/login" />;
  return (
    <Layout user={user} onLogout={onLogout}>
      <Outlet />
    </Layout>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getStoredUser();
    if (storedUser) {
      setUser(storedUser);
      registerGlobalUser(storedUser); // Ensure they are always in the searchable registry
    }
    setLoading(false);
  }, []);

  const handleAuthSuccess = (userData: User) => {
    setUser(userData);
    saveStoredUser(userData); // This calls registerGlobalUser internally now
  };

  const handleLogin = (email: string) => {
    const existing = getStoredUser();
    if (existing && existing.email === email) {
      handleAuthSuccess(existing);
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: email,
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        subscription: SubscriptionType.FREE,
        appCount: 0,
        uniqueId: `UID-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
      };
      handleAuthSuccess(newUser);
    }
  };

  const handleSignup = (name: string, email: string, location: string, uniqueId: string) => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      location,
      uniqueId: uniqueId.trim().toUpperCase(),
      subscription: SubscriptionType.FREE,
      appCount: 0
    };
    handleAuthSuccess(newUser);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('audit_pro_user');
  };

  const refreshUser = () => {
    const storedUser = getStoredUser();
    if (storedUser) setUser(storedUser);
  };

  if (loading) return null;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup onSignup={handleSignup} />} />

        <Route element={<PlatformLayout user={user} onLogout={handleLogout} />}>
          <Route path="/" element={<Dashboard user={user!} onRefreshUser={refreshUser} />} />
          <Route path="/profile" element={<Profile user={user!} onRefreshUser={refreshUser} onLogout={handleLogout} />} />
          <Route path="/create-app" element={<AppCreation user={user!} onRefreshUser={refreshUser} />} />
          <Route path="/subscription" element={<Subscription user={user!} onRefreshUser={refreshUser} />} />
          <Route path="/admin-portal-secret" element={<SecretAdmin />} />
        </Route>

        <Route path="/app/:appId">
          <Route path="join" element={<AppJoin />} />
          <Route path="signup" element={<AppSignup />} />
          <Route path="login" element={<AppLogin />} />
          <Route path="dashboard" element={<AuditWorkspace />} />
          <Route path="firm-dashboard" element={<FirmDashboard />} />
          <Route path="firm-create" element={<FirmCreateForm />} />
          <Route path="firm-requests" element={<FirmRequestList />} />
          <Route path="firm-request/:entryId" element={<FirmRequestDetail />} />
          <Route path="student-dashboard" element={<StudentDashboard />} />
          <Route path="work-list" element={<StudentWorkList type="available" />} />
          <Route path="report-list" element={<StudentWorkList type="reports" />} />
          <Route path="execute/:entryId" element={<AuditExecutionForm />} />
          <Route path="report/:entryId" element={<AuditReportDetail />} />
          <Route path="profile" element={<AppProfile />} />
          <Route path="edit/:entryId" element={<AuditEditForm />} />
          <Route path="form" element={<AuditForm title="Audit Entry" />} />
          <Route path="chat" element={<ChatRoomWrapper />} />
          <Route path="upgrade" element={<AppSubscription />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;
