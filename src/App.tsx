import React from 'react';
import {
  BrowserRouter, Navigate, Route, Routes,
} from 'react-router-dom';
import GlobalStyle from './globalStyle';
import AllRoutes from './routes/Routes';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import NoAccess from './pages/auth/NoAccess';
import Volleyball from './pages/Volleyball';
import { useAuth } from './hooks/useAuth';

// Owner (allowlist) gets the whole app; a volleyball manager only gets
// /volleyball-manager; any other signed-in account sees "Sem acesso".
function AppContent() {
  const {
    user, loading, isAllowed, isVolleyballManager, signIn, logOut,
  } = useAuth();

  if (loading) return null;
  if (!user) return <Login onSignIn={signIn} />;

  if (isAllowed) {
    return (
      <Layout>
        <AllRoutes />
      </Layout>
    );
  }

  if (isVolleyballManager) {
    return (
      <Routes>
        <Route path="/volleyball-manager" element={<Volleyball />} />
        <Route path="*" element={<Navigate to="/volleyball-manager" replace />} />
      </Routes>
    );
  }

  return <NoAccess email={user.email} onSignOut={logOut} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <GlobalStyle />
      <AppContent />
    </BrowserRouter>
  );
}
