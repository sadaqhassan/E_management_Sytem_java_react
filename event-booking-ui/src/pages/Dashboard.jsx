import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService, bookingService, venueService } from '../services/api';
import { Calendar, Ticket, DollarSign, MapPin, Plus, ListFilter, TrendingUp, AlertTriangle } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    eventsCount: 0,
    bookingsCount: 0,
    totalSales: 0,
    venuesCount: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const [events, bookings, venues] = await Promise.all([
          eventService.getAll(),
          bookingService.getAll(),
          venueService.getAll()
        ]);

        // Calculate stats
        const activeEvents = events.filter(e => new Date(e.eventDate) >= new Date()).length;
        const activeBookings = bookings.filter(b => b.bookingStatus === 'Confirmed');
        const totalSalesVal = activeBookings.reduce((sum, b) => sum + b.totalAmount, 0);

        setStats({
          eventsCount: events.length,
          bookingsCount: activeBookings.length,
          totalSales: totalSalesVal,
          venuesCount: venues.length
        });

        // Get 3 upcoming events
        const sortedUpcoming = events
          .filter(e => new Date(e.eventDate) >= new Date())
          .sort((a, b) => new Date(a.eventDate) - new Date(b.eventDate))
          .slice(0, 3);
        setRecentEvents(sortedUpcoming);
      } catch (err) {
        setError('Failed to fetch dashboard statistics. Verify backend database server connection.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(168,85,247,0.3)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#9ca3af' }}>Gathering statistics...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Management Dashboard</h1>
          <p className="page-subtitle">Real-time statistics & ticketing operation status</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/add-event" className="btn btn-primary">
            <Plus size={18} />
            Create Event
          </Link>
          <Link to="/bookings" className="btn btn-secondary">
            <ListFilter size={18} />
            View Reports
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertTriangle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Events</h3>
            <div className="stat-value">{stats.eventsCount}</div>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ color: '#10b981', background: 'rgba(16,185,129,0.1)' }}>
            <Ticket size={24} />
          </div>
          <div className="stat-info">
            <h3>Active Bookings</h3>
            <div className="stat-value" style={{ color: '#10b981' }}>{stats.bookingsCount}</div>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ color: '#f59e0b', background: 'rgba(245,158,11,0.1)' }}>
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <h3>Ticket Revenues</h3>
            <div className="stat-value" style={{ color: '#f59e0b' }}>${stats.totalSales.toFixed(2)}</div>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon" style={{ color: '#6366f1', background: 'rgba(99,102,241,0.1)' }}>
            <MapPin size={24} />
          </div>
          <div className="stat-info">
            <h3>Active Venues</h3>
            <div className="stat-value" style={{ color: '#6366f1' }}>{stats.venuesCount}</div>
          </div>
        </div>
      </div>

      {/* Main Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Left Column: Recent/Upcoming Events */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} style={{ color: '#a855f7' }} />
            Featured Upcoming Events
          </h2>
          
          {recentEvents.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem 0' }}>No upcoming events scheduled.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {recentEvents.map(ev => (
                <div 
                  key={ev.eventId} 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{ev.eventName}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                      {new Date(ev.eventDate).toLocaleDateString()} at {ev.venueName}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>
                      {ev.ticketPrice === 0 ? 'Free' : `$${ev.ticketPrice.toFixed(2)}`}
                    </div>
                    <span className={`badge ${ev.availableSeats > 0 ? 'badge-success' : 'badge-danger'}`} style={{ marginTop: '0.25rem' }}>
                      {ev.availableSeats > 0 ? `${ev.availableSeats} Left` : 'Sold Out'}
                    </span>
                  </div>
                </div>
              ))}
              <Link to="/events" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center' }}>
                View All Events
              </Link>
            </div>
          )}
        </div>

        {/* Right Column: Quick Start Guide */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Administrator Operations</h2>
            <p style={{ color: '#9ca3af', fontSize: '0.95rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
              Welcome to the university Event Flow management suite. Use the quick controls below to register new events, book customer tickets, inspect audit trails, or check venue capacities.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Link to="/events" className="btn btn-secondary" style={{ padding: '1rem', flexDirection: 'column', height: '100px', gap: '0.25rem' }}>
                <span style={{ fontSize: '1.2rem' }}>📅</span>
                <span style={{ fontSize: '0.85rem' }}>Search Events</span>
              </Link>
              <Link to="/bookings" className="btn btn-secondary" style={{ padding: '1rem', flexDirection: 'column', height: '100px', gap: '0.25rem' }}>
                <span style={{ fontSize: '1.2rem' }}>💳</span>
                <span style={{ fontSize: '0.85rem' }}>Bookings Audit</span>
              </Link>
            </div>
          </div>
          
          <div style={{ background: 'rgba(168,85,247,0.05)', border: '1px dashed rgba(168,85,247,0.2)', padding: '1rem', borderRadius: '12px', marginTop: '1.5rem' }}>
            <p style={{ fontSize: '0.85rem', color: '#a855f7', fontWeight: 500 }}>
              💡 Hint: To perform a booking test, make sure you create a customer first by registering via the login page.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
