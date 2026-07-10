import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { eventService, venueService } from '../services/api';
import { Calendar, Save, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AddEvent() {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form fields
  const [eventName, setEventName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('10:00');
  const [ticketPrice, setTicketPrice] = useState('0.00');
  const [venueId, setVenueId] = useState('');
  const [totalSeats, setTotalSeats] = useState('100');

  const categories = ['Technology', 'Music', 'Workshop', 'Arts', 'Business', 'Sports', 'Food & Drink'];

  useEffect(() => {
    async function loadVenues() {
      try {
        const data = await venueService.getAll();
        setVenues(data);
        if (data.length > 0) {
          setVenueId(data[0].venueId.toString());
        }
      } catch (err) {
        setError('Failed to fetch venues from database.');
      }
    }
    loadVenues();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!eventName.trim() || !category || !eventDate || !eventTime || !venueId) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    const price = parseFloat(ticketPrice);
    if (isNaN(price) || price < 0) {
      setError('Ticket price must be a positive number.');
      return;
    }

    const seats = parseInt(totalSeats);
    if (isNaN(seats) || seats <= 0) {
      setError('Total seats must be a positive integer greater than zero.');
      return;
    }

    // Check date not in the past
    const selectedDate = new Date(eventDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    if (selectedDate < today) {
      setError('Event date cannot be in the past.');
      return;
    }

    // Check venue capacity
    const selectedVenueObj = venues.find(v => v.venueId.toString() === venueId);
    if (selectedVenueObj && seats > selectedVenueObj.capacity) {
      setError(`Seating count (${seats}) exceeds physical venue capacity (${selectedVenueObj.capacity}) for ${selectedVenueObj.venueName}.`);
      return;
    }

    // Submit
    setLoading(true);
    try {
      await eventService.create({
        eventName: eventName.trim(),
        description: description.trim() || null,
        category,
        eventDate: eventDate,
        eventTime: eventTime + ':00', // API expects TimeSpan hh:mm:ss
        ticketPrice: price,
        venueId: parseInt(venueId),
        totalSeats: seats
      });
      navigate('/events');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event. Database schema constraint violated.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/events" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#9ca3af', textDecoration: 'none', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Events
        </Link>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ padding: '10px', background: 'rgba(124,58,237,0.1)', borderRadius: '12px', color: '#a855f7' }}>
            <Calendar size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Register New Event</h1>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Create an event entry under a designated venue</p>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="eventName">Event Name *</label>
            <input
              id="eventName"
              type="text"
              className="form-control"
              placeholder="e.g. Annual Tech Symposium"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description</label>
            <textarea
              id="description"
              className="form-control"
              rows="3"
              placeholder="Describe the details, key topics or criteria for the event..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="category">Category *</label>
              <select
                id="category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={loading}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="venueId">Host Venue *</label>
              <select
                id="venueId"
                className="form-control"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                disabled={loading}
                required
              >
                {venues.map(v => (
                  <option key={v.venueId} value={v.venueId}>
                    {v.venueName} (Cap: {v.capacity})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="eventDate">Event Date *</label>
              <input
                id="eventDate"
                type="date"
                className="form-control"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="eventTime">Event Time *</label>
              <input
                id="eventTime"
                type="time"
                className="form-control"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="ticketPrice">Ticket Price ($) *</label>
              <input
                id="ticketPrice"
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="totalSeats">Total Seats *</label>
              <input
                id="totalSeats"
                type="number"
                min="1"
                className="form-control"
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            <Save size={18} />
            {loading ? 'Creating event...' : 'Register Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
