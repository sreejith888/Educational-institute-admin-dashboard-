import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TestFormPage from './pages/TestFormPage';
import QuestionsPage from './pages/QuestionsPage';
import PreviewPage from './pages/PreviewPage';
import TrackingPage from './pages/TrackingPage';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'DM Sans, sans-serif', fontSize: 14 },
            duration: 3000,
          }}
        />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/tests" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/tests/create" element={<ProtectedRoute><TestFormPage /></ProtectedRoute>} />
          <Route path="/tests/:id/edit" element={<ProtectedRoute><TestFormPage /></ProtectedRoute>} />
          <Route path="/tests/:id/questions" element={<ProtectedRoute><QuestionsPage /></ProtectedRoute>} />
          <Route path="/tests/:id/preview" element={<ProtectedRoute><PreviewPage /></ProtectedRoute>} />
          <Route path="/tracking" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
