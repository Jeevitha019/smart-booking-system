import React, { useState } from 'react';
import { getMyBookings } from '../services/api';

const MyBookings = () => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);
    try {
      const res = await getMyBookings(email);
      setBookings(res.data);
      setSearched(true);
    } catch (err) {
      setError('Failed to fetch bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Find My Bookings</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="email" 
            placeholder="Enter your email address" 
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {error && <div style={{ color: 'red', textAlign: 'center', padding: '1rem' }}>{error}</div>}

      {searched && !loading && !error && (
        <div className="animate-fade-in">
          {bookings.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No bookings found for this email address.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {bookings.map(booking => (
                <div key={booking._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
                      {booking.expertId?.name || 'Unknown Expert'}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                      {booking.expertId?.category || 'Category'}
                    </p>
                    <p style={{ fontWeight: '500' }}>
                      📅 {booking.date} &nbsp;|&nbsp; ⏰ {booking.timeSlot}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={`badge badge-${booking.status}`}>{booking.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MyBookings;
