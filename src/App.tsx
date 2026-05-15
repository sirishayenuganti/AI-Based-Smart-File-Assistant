import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'sonner';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import UploadFilePage from './pages/UploadFilePage';
import ProfilePage from './pages/ProfilePage';
import QueryAnswersPage from './pages/QueryAnswersPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/upload" element={<UploadFilePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/query" element={<QueryAnswersPage />} />
            {/* Redirect old dashboard route to upload */}
            <Route path="/dashboard" element={<Navigate to="/upload" replace />} />
          </Routes>
          <Toaster 
            position="top-right"
            richColors
            closeButton
            duration={4000}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;