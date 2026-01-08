import React, { useState } from 'react';
import { AuthProvider, useAuth, Login } from '@neximine/shared';
import { Studio } from './pages/Studio';
import { ContentCreator } from './pages/ContentCreator';
import { SocialHub } from './pages/SocialHub';
import { Layout } from './components/Layout';
import { Loader2 } from 'lucide-react';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'studio' | 'creator' | 'social'>('studio');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-100">
        <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
      </div>
    );
  }

  // Enforce Login before accessing the app features
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout 
      currentPage={currentPage} 
      onNavigate={(page: any) => setCurrentPage(page)}
    >
      {currentPage === 'studio' && <Studio />}
      {currentPage === 'creator' && <ContentCreator />}
      {currentPage === 'social' && <SocialHub />}
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}