import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Sidebar from './components/Header/Header';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Home from './pages/Home/Home';
import PostingPage from './pages/PostingPage/PostingPage';
import AccountPage from './pages/AccountPage/AccountPage';
import Login from './pages/Login/Login';
import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="App">
          <Routes>
            {/* Login route without sidebar */}
            <Route path="/login" element={<Login />} />
            
            {/* Routes with sidebar */}
            <Route path="/*" element={
              <>
                <Sidebar />
                <main className="main-content">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route 
                      path="/post" 
                      element={
                        <ProtectedRoute>
                          <PostingPage />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="/account" 
                      element={
                        <ProtectedRoute>
                          <AccountPage />
                        </ProtectedRoute>
                      } 
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>
              </>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;