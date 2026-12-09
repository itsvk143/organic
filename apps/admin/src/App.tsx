import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage'));

export function App() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading Admin Dashboard...</div>}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Suspense>
  );
}

export default App;
