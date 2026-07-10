import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService, venueService } from '../services/api';
import { Calendar, Save, ArrowLeft, AlertCircle } from 'lucide-react';

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Form fields
  const [eventName, setEventName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [venueId, setVenueId] = useState('');
  const [totalSeats, setTotalSeats] = useState('');

  const categories = ['Technology', 'Music', 'Workshop', 'Arts', 'Business', 'Sports', 'Food & Drink'];

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [venuesList, evData] = await Promise.all([
          venueService.getAll(),
          eventService.getById(parseInt(id))
        ]);

        setVenues(venuesList);
        
        // Populate fields
        setEventName(evData.eventName);
        setDescription(evData.description || '');
        setCategory(evData.category);
        
        // Date formatting to YYYY-MM-DD
        const formattedDate = evData.eventDate.substring(0, 10);
        setEventDate(formattedDate);
        
        // Time formatting from hh:mm:ss to hh:mm
        const formattedTime = evData.eventTime.substring(0, 5);
        setEventTime(formattedTime);
        
        setTicketPrice(evData.ticketPrice.toString());
        setVenueId(evData.venueId.toString());
        setTotalSeats(evData.totalSeats.toString());
      } catch (err) {
        setError('Failed to load event details or venues list.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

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
    setSubmitting(true);
    try {
      await eventService.update(parseInt(id), {
        eventId: parseInt(id),
        eventName: eventName.trim(),
        description: description.trim() || null,
        category,
        eventDate: eventDate,
        eventTime: eventTime.length === 5 ? eventTime + ':00' : eventTime,
        ticketPrice: price,
        venueId: parseInt(venueId),
        totalSeats: seats
      });
      navigate('/events');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event. Database schema constraint violated.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
        <div style={{ width: '32px', height: '32px', border: '3px solid rgba(168,85,247,0.3)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Update Event Details</h1>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Modify event settings, pricing, or seating allocations</p>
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
            <label className="form-label" htmlFor="edit-eventName">Event Name *</label>
            <input
              id="edit-eventName"
              type="text"
              className="form-control"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="edit-description">Description</label>
            <textarea
              id="edit-description"
              className="form-control"
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-category">Category *</label>
              <select
                id="edit-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={submitting}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-venueId">Host Venue *</label>
              <select
                id="edit-venueId"
                className="form-control"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                disabled={submitting}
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
              <label className="form-label" htmlFor="edit-eventDate">Event Date *</label>
              <input
                id="edit-eventDate"
                type="date"
                className="form-control"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-eventTime">Event Time *</label>
              <input
                id="edit-eventTime"
                type="time"
                className="form-control"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="edit-ticketPrice">Ticket Price ($) *</label>
              <input
                id="edit-ticketPrice"
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-totalSeats">Total Seats *</label>
              <input
                id="edit-totalSeats"
                type="number"
                min="1"
                className="form-control"
                value={totalSeats}
                onChange={(e) => setTotalSeats(e.target.value)}
                disabled={submitting}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={submitting}
          >
            <Save size={18} />
            {submitting ? 'Saving modifications...' : 'Save Modifications'}
          </button>
        </form>
      </div>
    </div>
  );
}
