import React, { useState, useEffect } from 'react';
import { bookingService, eventService, customerService } from '../services/api';
import { Calendar, User, FileText, CheckCircle2, AlertTriangle, AlertCircle, XCircle } from 'lucide-react';

export default function BookingsReport({ user }) {
  const [bookings, setBookings] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters
  const [filterEventId, setFilterEventId] = useState('');
  const [filterCustomerId, setFilterCustomerId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const loadData = async (filters = {}) => {
    try {
      setLoading(true);
      const data = await bookingService.getAll(filters);
      setBookings(data);
    } catch (err) {
      setError('Failed to fetch bookings list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function loadDropdowns() {
      try {
        const [events, customers] = await Promise.all([
          eventService.getAll(),
          customerService.getAll()
        ]);
        setEventsList(events);
        setCustomersList(customers);
      } catch (err) {
        console.error('Failed to load filter option lists', err);
      }
    }
    loadDropdowns();
    loadData();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadData({
      eventId: filterEventId || undefined,
      customerId: filterCustomerId || undefined,
      status: filterStatus || undefined
    });
  };

  const handleClearFilters = () => {
    setFilterEventId('');
    setFilterCustomerId('');
    setFilterStatus('');
    loadData();
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This will restore seats and mark transaction as refunded.')) {
      return;
    }

    try {
      setError('');
      const res = await bookingService.cancel(bookingId);
      setSuccess(res.message || 'Booking cancelled and seats restored successfully!');
      
      // Reload current filtered list
      loadData({
        eventId: filterEventId || undefined,
        customerId: filterCustomerId || undefined,
        status: filterStatus || undefined
      });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel the booking.');
    }
  };

  // Metrics calculations
  const activeBookings = bookings.filter(b => b.bookingStatus === 'Confirmed');
  const totalSales = activeBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const totalTickets = activeBookings.reduce((sum, b) => sum + b.numberOfTickets, 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bookings Audit & Reports</h1>
          <p className="page-subtitle">Inspect registration entries and execute ticket cancellations</p>
        </div>
      </div>

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-danger">
          <XCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Report Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card glass-panel" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(124, 58, 237, 0.1)', color: '#a855f7' }}>
            <FileText size={20} />
          </div>
          <div className="stat-info">
            <h3>Registered Transactions</h3>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{bookings.length}</div>
          </div>
        </div>

        <div className="stat-card glass-panel" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <CheckCircle2 size={20} />
          </div>
          <div className="stat-info">
            <h3>Tickets Booked</h3>
            <div className="stat-value" style={{ fontSize: '1.4rem', color: '#10b981' }}>{totalTickets}</div>
          </div>
        </div>

        <div className="stat-card glass-panel" style={{ padding: '1.25rem' }}>
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <TrendingUpIcon size={20} />
          </div>
          <div className="stat-info">
            <h3>Active Revenue</h3>
            <div className="stat-value" style={{ fontSize: '1.4rem', color: '#f59e0b' }}>${totalSales.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* Filters Form */}
      <form onSubmit={handleFilterSubmit} className="search-filter-container glass-panel" style={{ marginBottom: '2rem' }}>
        <div className="filter-item">
          <label className="form-label" htmlFor="filter-event">Filter by Event</label>
          <select
            id="filter-event"
            className="form-control"
            style={{ height: '36px', padding: '0.4rem 0.8rem' }}
            value={filterEventId}
            onChange={(e) => setFilterEventId(e.target.value)}
          >
            <option value="">All Events</option>
            {eventsList.map(e => (
              <option key={e.eventId} value={e.eventId}>{e.eventName}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label className="form-label" htmlFor="filter-customer">Filter by Customer</label>
          <select
            id="filter-customer"
            className="form-control"
            style={{ height: '36px', padding: '0.4rem 0.8rem' }}
            value={filterCustomerId}
            onChange={(e) => setFilterCustomerId(e.target.value)}
          >
            <option value="">All Customers</option>
            {customersList.map(c => (
              <option key={c.customerId} value={c.customerId}>{c.fullName} ({c.email})</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label className="form-label" htmlFor="filter-status">Booking Status</label>
          <select
            id="filter-status"
            className="form-control"
            style={{ height: '36px', padding: '0.4rem 0.8rem' }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', height: '36px' }}>
            Filter
          </button>
          <button type="button" onClick={handleClearFilters} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', height: '36px' }}>
            Reset
          </button>
        </div>
      </form>

      {/* Bookings Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid rgba(168,85,247,0.3)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
          <h3>No bookings match the selected filters.</h3>
        </div>
      ) : (
        <div className="glass-panel table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Event Name</th>
                <th>Customer Name</th>
                <th>Date</th>
                <th>Tickets</th>
                <th>Amount</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => {
                const isCancelled = b.bookingStatus.toLowerCase() === 'cancelled';
                return (
                  <tr key={b.bookingId}>
                    <td style={{ fontWeight: 600, color: '#a855f7' }}>#{b.bookingId}</td>
                    <td>{b.eventName}</td>
                    <td>{b.customerName}</td>
                    <td style={{ fontSize: '0.85rem' }}>{new Date(b.bookingDate).toLocaleString()}</td>
                    <td>{b.numberOfTickets}</td>
                    <td style={{ fontWeight: 600 }}>${b.totalAmount.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${isCancelled ? 'badge-danger' : 'badge-success'}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {!isCancelled ? (
                        <button
                          onClick={() => handleCancelBooking(b.bookingId)}
                          className="btn btn-secondary"
                          style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                        >
                          Cancel Booking
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.85rem', color: '#6b7280', fontStyle: 'italic', paddingRight: '0.5rem' }}>Refunded</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Simple fallback helper if icon not imported
function TrendingUpIcon({ size }) {
  return <span style={{ fontSize: `${size}px` }}>📈</span>;
}
