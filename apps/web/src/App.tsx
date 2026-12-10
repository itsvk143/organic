import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MainLayout } from './layouts/MainLayout';

const HomePage = React.lazy(() => import('./pages/HomePage'));
const ReactionsPage = React.lazy(() => import('./pages/ReactionsPage'));
const ReagentsPage = React.lazy(() => import('./pages/ReagentsPage'));
const MechanismsPage = React.lazy(() => import('./pages/MechanismsPage'));
const ConversionsPage = React.lazy(() => import('./pages/ConversionsPage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

function PageSkeleton() {
  return <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />;
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/reactions" element={<ReactionsPage />} />
              <Route path="/reactions/syn-addition" element={<ReactionsPage presetCategory="syn_addition" />} />
              <Route path="/reactions/anti-addition" element={<ReactionsPage presetCategory="anti_addition" />} />
              <Route path="/reactions/:id" element={<ReactionsPage />} />
              <Route path="/reagents" element={<ReagentsPage />} />
              <Route path="/reagents/:id" element={<ReagentsPage />} />
              <Route path="/mechanisms" element={<MechanismsPage />} />
              <Route path="/conversions" element={<ConversionsPage />} />
              <Route path="/practice" element={<Navigate to="/" replace />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
