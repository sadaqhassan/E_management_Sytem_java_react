import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { eventService, bookingService } from '../services/api';
import { Ticket, ArrowLeft, CreditCard, AlertCircle, Sparkles } from 'lucide-react';

export default function BookTicket({ user }) {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form fields
  const [numTickets, setNumTickets] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');

  useEffect(() => {
    async function loadEvent() {
      try {
        const data = await eventService.getById(parseInt(eventId));
        setEventData(data);
      } catch (err) {
        setError('Failed to retrieve event data.');
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, [eventId]);

  const handleTicketsChange = (e) => {
    const value = parseInt(e.target.value);
    if (isNaN(value)) {
      setNumTickets('');
      return;
    }
    setNumTickets(Math.max(1, value));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const ticketsCount = parseInt(numTickets);
    if (isNaN(ticketsCount) || ticketsCount <= 0) {
      setError('You must book at least 1 ticket.');
      return;
    }

    if (eventData && ticketsCount > eventData.availableSeats) {
      setError(`Cannot book ${ticketsCount} tickets. Only ${eventData.availableSeats} seats remain.`);
      return;
    }

    setBookingLoading(true);
    try {
      await bookingService.create({
        eventId: parseInt(eventId),
        customerId: user.customerId,
        numberOfTickets: ticketsCount,
        paymentMethod: paymentMethod
      });
      
      // Redirect to reports page on successful booking
      navigate('/bookings');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Transaction failed. Could not secure tickets.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
        <div style={{ width: '32px', height: '32px', border: '3px solid rgba(168,85,247,0.3)', borderTopColor: '#a855f7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
        <h2 style={{ color: '#ef4444' }}>Event Not Found</h2>
        <Link to="/events" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Back to Events List
        </Link>
      </div>
    );
  }

  const isSoldOut = eventData.availableSeats <= 0;
  const totalPrice = numTickets * eventData.ticketPrice;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/events" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#9ca3af', textDecoration: 'none', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Events
        </Link>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
          <div style={{ padding: '10px', background: 'rgba(124,58,237,0.1)', borderRadius: '12px', color: '#a855f7' }}>
            <Ticket size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Checkout Tickets</h1>
            <p style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Confirm your seats and finalize the transaction</p>
          </div>
        </div>

        {isSoldOut ? (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
            <AlertCircle size={20} />
            <span>This event is sold out! No bookings can be placed.</span>
          </div>
        ) : eventData.availableSeats < 10 && (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem', background: 'rgba(245,158,11,0.08)', color: '#f59e0b', borderColor: 'rgba(245,158,11,0.2)' }}>
            <AlertCircle size={20} />
            <span>Hurry! Only {eventData.availableSeats} seats remaining for this event!</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '1.5rem' }}>
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--card-border)', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>{eventData.eventName}</h3>
          <p style={{ fontSize: '0.9rem', color: '#9ca3af', marginBottom: '0.75rem' }}>{eventData.description || 'No description'}</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
            <div>
              <span style={{ color: '#6b7280' }}>Venue:</span>
              <p style={{ fontWeight: 500, color: '#f3f4f6', marginTop: '0.1rem' }}>{eventData.venueName}</p>
            </div>
            <div>
              <span style={{ color: '#6b7280' }}>Date & Time:</span>
              <p style={{ fontWeight: 500, color: '#f3f4f6', marginTop: '0.1rem' }}>
                {new Date(eventData.eventDate).toLocaleDateString()} at {eventData.eventTime.substring(0, 5)}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleBookingSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="numTickets">Number of Tickets *</label>
            <input
              id="numTickets"
              type="number"
              min="1"
              max={eventData.availableSeats}
              className="form-control"
              value={numTickets}
              onChange={handleTicketsChange}
              disabled={bookingLoading || isSoldOut}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="paymentMethod">Payment Method *</label>
            <select
              id="paymentMethod"
              className="form-control"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              disabled={bookingLoading || isSoldOut}
              required
            >
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
            </select>
          </div>

          <div style={{ padding: '1.25rem', background: 'rgba(168,85,247,0.04)', border: '1px solid rgba(168,85,247,0.1)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Booking Summary</span>
              <p style={{ fontSize: '0.95rem', color: '#a855f7', fontWeight: 600, marginTop: '0.1rem' }}>
                {numTickets} ticket(s) × ${eventData.ticketPrice.toFixed(2)}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Total Amount</span>
              <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f3f4f6' }}>
                ${totalPrice.toFixed(2)}
              </p>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={bookingLoading || isSoldOut || numTickets <= 0}
          >
            <Sparkles size={18} />
            {bookingLoading ? 'Processing transaction...' : 'Purchase Tickets'}
          </button>
        </form>
      </div>
    </div>
  );
}
