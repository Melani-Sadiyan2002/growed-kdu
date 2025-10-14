import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { isAuthenticated } from './utils/auth';

// Import pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AdminAttendance from './pages/AdminAttendance';
import AdminChats from './pages/AdminChats';
import CounsellorDashboard from './pages/CounsellorDashboard';
import LecturerDashboard from './pages/LecturerDashboard';
import Profile from './pages/Profile';
import Welcome from './pages/Welcome';

// Auth guard for protected routes
const ProtectedRoute = ({ element }) => {
  return isAuthenticated() ? element : <Navigate to="/login" replace />;
};

// Routes component
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Welcome />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/home" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      
      {/* Protected routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute element={<AdminDashboard />} />} />
      <Route path="/admin/attendance" element={<ProtectedRoute element={<AdminAttendance />} />} />
      <Route path="/admin/chats" element={<ProtectedRoute element={<AdminChats />} />} />
      <Route path="/counsellor/dashboard" element={<ProtectedRoute element={<CounsellorDashboard />} />} />
      <Route path="/lecturer/dashboard" element={<ProtectedRoute element={<LecturerDashboard />} />} />
      <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
        
      {/* Fallback route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;