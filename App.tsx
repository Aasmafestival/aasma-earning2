import React, { useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { AuthPage } from './pages/auth/Auth';
import { UserHome } from './pages/user/UserDashboard';
import { WalletPage } from './pages/user/Wallet';
import { ReferPage, MenuPage } from './pages/user/ReferMenu';
import { PrivacyPolicy } from './pages/user/PrivacyPolicy';
import { TermsConditions } from './pages/user/TermsConditions';
import { ResetPassword } from './pages/user/ResetPassword';
import { UserProfile } from './pages/user/UserProfile';
import { PaymentMethods } from './pages/user/PaymentMethods';
import { UserLayout } from './components/layout/UserLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CreatorAuth } from './pages/creator/CreatorAuth';
import { CreatorDashboard } from './pages/creator/CreatorDashboard';

const AppContent: React.FC = () => {
  const { currentUser, isAdmin, currentCreator, loading } = useApp();
  const [userPage, setUserPage] = useState<'home' | 'refer' | 'wallet' | 'menu' | 'privacy' | 'terms' | 'reset-password' | 'profile' | 'payment-method'>('home');
  const [showCreatorGate, setShowCreatorGate] = useState(false);

  if (loading) return <div className="h-screen bg-black text-emerald-500 flex items-center justify-center font-bold">Loading TaskMaster...</div>;

  // 1. Admin View
  if (isAdmin) {
    return <AdminDashboard />;
  }

  // 2. Creator Portal (Authenticated)
  if (currentCreator) {
      return <CreatorDashboard />;
  }

  // 3. Creator Portal (Auth Screen - Access Granted by Gatekeeper)
  if (showCreatorGate) {
      return <CreatorAuth />;
  }

  // 4. Regular User (Authenticated)
  if (currentUser) {
      // Handle Full Screen User Pages
      if (userPage === 'privacy') return <PrivacyPolicy onBack={() => setUserPage('menu')} />;
      if (userPage === 'terms') return <TermsConditions onBack={() => setUserPage('menu')} />;
      if (userPage === 'reset-password') return <ResetPassword onBack={() => setUserPage('menu')} />;
      if (userPage === 'profile') return <UserProfile onBack={() => setUserPage('menu')} />;
      if (userPage === 'payment-method') return <PaymentMethods onBack={() => setUserPage('wallet')} />;

      // User Routing wrapped in Layout
      return (
        <UserLayout activePage={userPage as any} onNavigate={setUserPage}>
          {userPage === 'home' && <UserHome />}
          {userPage === 'refer' && <ReferPage />}
          {userPage === 'wallet' && <WalletPage onNavigate={setUserPage} />}
          {userPage === 'menu' && <MenuPage onNavigate={setUserPage} />}
        </UserLayout>
      );
  }

  // 5. Public Auth Page (Login/Register)
  return (
    <AuthPage 
       onCreatorGateAccess={() => setShowCreatorGate(true)}
    />
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;