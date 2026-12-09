import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ServicesPage from './pages/ServicesPage';
import UsersPage from './pages/UsersPage';
import MyServicesPage from './pages/MyServicesPage';
import AllBookingsPage from './pages/AllBookingsPage';
import BookingPage from './pages/BookingPage';
import ProfilePage from './pages/ProfilePage';

function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: string[] }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="page-loading">Загрузка...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
    return <>{children}</>;
}

function AppRoutes() {
    return <Routes>
        <Route path="/" element={<ServicesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/my-services" element={<ProtectedRoute roles={['user']}><MyServicesPage /></ProtectedRoute>} />
        <Route path="/book/:serviceId" element={<ProtectedRoute roles={['user']}><BookingPage /></ProtectedRoute>} />
        <Route path="/all-bookings" element={<ProtectedRoute roles={['admin', 'worker']}><AllBookingsPage /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>;
}
export default function App() {
    return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
