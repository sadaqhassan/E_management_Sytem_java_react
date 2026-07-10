import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { Calendar, LayoutDashboard, Ticket, FileText, Info, LogOut, ShieldAlert } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import EventList from './pages/EventList';
import AddEvent from './pages/AddEvent';
import EditEvent from './pages/EditEvent';
import BookTicket from './pages/BookTicket';
import BookingsReport from './pages/BookingsReport';
import AboutContact from './pages/AboutContact';

function Navigation({ user, onLogout }) {
  const location = useLocation();
  
  if (!user) return null;

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <Ticket size={28} />
        <span>EventFlow_</span>
      </Link>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          <LayoutDashboard size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          Dashboard
        </Link>
        <Link to="/events" className={`nav-link ${location.pathname.startsWith('/events') || location.pathname.startsWith('/edit-event') || location.pathname.startsWith('/add-event') ? 'active' : ''}`}>
          <Calendar size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          Events
        </Link>
        <Link to="/bookings" className={`nav-link ${location.pathname.startsWith('/bookings') ? 'active' : ''}`}>
          <FileText size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          Reports & Bookings
        </Link>
        <Link to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}>
          <Info size={18} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
          About
        </Link>
        
        <div className="nav-user">
          <span className="user-tag">{user.fullName}</span>
          <button onClick={onLogout} className="logout-btn" title="Log Out">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}

// Protected Route Component
function ProtectedRoute({ user, children }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <Router>
      <div className="app-container">
        <Navigation user={currentUser} onLogout={handleLogout} />
        
        <main className="main-content">
          <Routes>
            <Route 
              path="/login" 
              element={currentUser ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />} 
            />
            
            <Route 
              path="/" 
              element={
                <ProtectedRoute user={currentUser}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/events" 
              element={
                <ProtectedRoute user={currentUser}>
                  <EventList />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/add-event" 
              element={
                <ProtectedRoute user={currentUser}>
                  <AddEvent />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/edit-event/:id" 
              element={
                <ProtectedRoute user={currentUser}>
                  <EditEvent />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/book/:eventId" 
              element={
                <ProtectedRoute user={currentUser}>
                  <BookTicket user={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/bookings" 
              element={
                <ProtectedRoute user={currentUser}>
                  <BookingsReport user={currentUser} />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/about" 
              element={
                <ProtectedRoute user={currentUser}>
                  <AboutContact />
                </ProtectedRoute>
              } 
            />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        
        <footer className="footer">
          <p>© 2026 EventFlow Ticketing Systems. Designed for University Course Assessment.</p>
        </footer>
      </div>
    </Router>
  );
}
