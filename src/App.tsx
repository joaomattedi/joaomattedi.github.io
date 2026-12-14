import React from 'react';
import {
  BrowserRouter, Navigate, Route, Routes,
} from 'react-router-dom';
import GlobalStyle from './globalStyle';
import AllRoutes from './routes/Routes';
import Layout from './components/Layout';
import Login from './pages/Login';
import Volleyball from './pages/Volleyball';
import { useAuth } from './hooks/useAuth';

function App() {
  const { loading, isAllowed, isVolleyballManager } = useAuth();

  if (loading) return null;

  return (
    <BrowserRouter>
      <GlobalStyle />
      {isAllowed && (
        <Layout>
          <AllRoutes />
        </Layout>
      )}
      {!isAllowed && isVolleyballManager && (
        // Managers only see the volleyball page, without the personal sidebar.
        <Routes>
          <Route path="/volleyball-manager" element={<Volleyball />} />
          <Route path="*" element={<Navigate to="/volleyball-manager" replace />} />
        </Routes>
      )}
      {!isAllowed && !isVolleyballManager && <Login />}
    </BrowserRouter>
  );
}

export default App;
