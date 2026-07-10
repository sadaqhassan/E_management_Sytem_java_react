import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/api';
import { Calendar, Clock, MapPin, Search, Plus, Trash2, Edit3, CheckCircle2, Ticket, XCircle } from 'lucide-react';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Search parameters
  const [searchName, setSearchName] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Categories list
  const categories = ['Technology', 'Music', 'Workshop', 'Arts', 'Business', 'Sports', 'Food & Drink'];

  const fetchEvents = async (searchParams = {}) => {
    try {
      setLoading(true);
      setError('');
      
      let data;
      if (searchParams.name || searchParams.category || searchParams.date) {
        data = await eventService.search(searchParams);
      } else {
        data = await eventService.getAll();
      }
      setEvents(data);
    } catch (err) {
      setError('Failed to fetch events from API. Make sure database contains table data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEvents({
      name: searchName.trim(),
      category: searchCategory,
      date: searchDate
    });
  };

  const handleClearFilters = () => {
    setSearchName('');
    setSearchCategory('');
    setSearchDate('');
    fetchEvents();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event? All associated bookings might be affected.')) {
      return;
    }

    try {
      await eventService.delete(id);
      setSuccess('Event deleted successfully.');
      fetchEvents();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete the event.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Available Events</h1>
          <p className="page-subtitle">Search, manage, or book tickets for university programs</p>
        </div>
        <Link to="/add-event" className="btn btn-primary">
          <Plus size={18} />
          Create Event
        </Link>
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

      {/* Search and Filters Bar */}
      <form onSubmit={handleSearchSubmit} className="search-filter-container glass-panel">
        <div className="filter-item">
          <label className="form-label" htmlFor="search-name">Event Name</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: '#6b7280' }} />
            <input
              id="search-name"
              type="text"
              placeholder="e.g. Tech Summit"
              className="form-control"
              style={{ paddingLeft: '32px', height: '36px' }}
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-item">
          <label className="form-label" htmlFor="search-category">Category</label>
          <select
            id="search-category"
            className="form-control"
            style={{ height: '36px', padding: '0.4rem 0.8rem' }}
            value={searchCategory}
            onChange={(e) => setSearchCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label className="form-label" htmlFor="search-date">Event Date</label>
          <input
            id="search-date"
            type="date"
            className="form-control"
            style={{ height: '36px', padding: '0.4rem 0.8rem' }}
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1rem', height: '36px' }}>
            Search
          </button>
          <button type="button" onClick={handleClearFilters} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', height: '36px' }}>
            Clear
          </button>
        </div>
      </form>

      {/* Events Results */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
          <div style={{ width: '32px', height: '32px', border: '3px solid rgba(168,85,247,0.3)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </div>
      ) : events.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
          <h3>No events found match your search criteria.</h3>
          <p style={{ marginTop: '0.5rem' }}>Create a new event or try broadening your filter criteria.</p>
        </div>
      ) : (
        <div className="events-grid">
          {events.map(ev => {
            const isSoldOut = ev.availableSeats <= 0;
            return (
              <div key={ev.eventId} className="event-card glass-panel">
                <div className="event-card-header">
                  <span className="category-badge">{ev.category}</span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginTop: '0.25rem' }}>{ev.eventName}</h3>
                </div>
                <div className="event-card-body">
                  <p style={{ fontSize: '0.9rem', color: '#9ca3af', lineHeight: '1.4', marginBottom: '0.5rem' }}>
                    {ev.description || 'No description provided.'}
                  </p>
                  
                  <div className="event-info-row">
                    <Calendar size={15} />
                    <span>{new Date(ev.eventDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>

                  <div className="event-info-row">
                    <Clock size={15} />
                    <span>{ev.eventTime}</span>
                  </div>

                  <div className="event-info-row">
                    <MapPin size={15} />
                    <span>{ev.venueName}</span>
                  </div>

                  <div className="price-seats-row">
                    <div className={`event-price ${ev.ticketPrice === 0 ? 'free' : ''}`}>
                      {ev.ticketPrice === 0 ? 'FREE' : `$${ev.ticketPrice.toFixed(2)}`}
                    </div>
                    <div className="seats-indicator">
                      <span className={`seats-badge ${isSoldOut ? 'sold-out' : 'available'}`}>
                        {isSoldOut ? 'SOLD OUT' : `${ev.availableSeats} of ${ev.totalSeats} seats`}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="event-card-footer">
                  <Link
                    to={`/book/${ev.eventId}`}
                    className={`btn btn-primary ${isSoldOut ? 'disabled' : ''}`}
                    style={{ flex: 1, fontSize: '0.85rem', padding: '0.5rem' }}
                    onClick={(e) => isSoldOut && e.preventDefault()}
                  >
                    <Ticket size={16} />
                    Book Ticket
                  </Link>
                  <Link
                    to={`/edit-event/${ev.eventId}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Edit Event"
                  >
                    <Edit3 size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(ev.eventId)}
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem', aspectRatio: '1', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    title="Delete Event"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
