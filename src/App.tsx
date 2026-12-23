import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import GlobalStyle from './globalStyle';
import Home from './pages/Home';

// Loaded on demand so visitors of the public page never download Firebase.
const PrivateArea = lazy(() => import('./PrivateArea'));

export default function App() {
  return (
    <BrowserRouter>
      <GlobalStyle />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<PrivateArea />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
