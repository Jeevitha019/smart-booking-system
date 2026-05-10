import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExpertById, createBooking } from '../services/api';
import socket from '../services/socket';

const ExpertDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Booking Form State
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userPhone: '',
    notes: ''
  });
  
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState(null);
  const [bookingError, setBookingError] = useState(null);

  useEffect(() => {
    const fetchExpert = async () => {
      try {
        const res = await getExpertById(id);
        setExpert(res.data);
        if (res.data.availableSlots?.length > 0) {
          setSelectedDate(res.data.availableSlots[0].date);
        }
      } catch (err) {
        setError('Failed to fetch expert details');
      } finally {
        setLoading(false);
      }
    };

    fetchExpert();

    // Socket listener for real-time slot updates
    const handleSlotBooked = (data) => {
      if (data.expertId === id) {
        setExpert((prevExpert) => {
          if (!prevExpert) return prevExpert;
          const updatedSlots = prevExpert.availableSlots.map(day => {
            if (day.date === data.date) {
              return { ...day, slots: day.slots.filter(s => s !== data.timeSlot) };
            }
            return day;
          });
          return { ...prevExpert, availableSlots: updatedSlots };
        });
        
        // If the current user has selected the slot that just got booked, deselect it and show warning
        setSelectedSlot((prevSelected) => {
            if (selectedDate === data.date && prevSelected === data.timeSlot) {
                setBookingError('The slot you selected was just booked by someone else. Please choose another one.');
                return '';
            }
            return prevSelected;
        });
      }
    };

    socket.on('slotBooked', handleSlotBooked);

    return () => {
      socket.off('slotBooked', handleSlotBooked);
    };
    // eslint-disable-next-line
  }, [id, selectedDate]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError(null);
    setBookingMessage(null);

    if (!selectedDate || !selectedSlot) {
      setBookingError('Please select a date and time slot.');
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        expertId: id,
        date: selectedDate,
        timeSlot: selectedSlot,
        ...formData
      };
      await createBooking(payload);
      setBookingMessage('Booking successful! Redirecting to your bookings...');
      
      // Clear form
      setFormData({ userName: '', userEmail: '', userPhone: '', notes: '' });
      setSelectedSlot('');
      
      setTimeout(() => navigate('/my-bookings'), 2000);
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setBookingError(err.response.data.error);
      } else {
        setBookingError('An error occurred while booking. Please try again.');
      }
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading expert details...</div>;
  if (error) return <div style={{ color: 'red', textAlign: 'center', padding: '3rem' }}>{error}</div>;
  if (!expert) return null;

  const currentDaySlots = expert.availableSlots.find(d => d.date === selectedDate)?.slots || [];

  return (
    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1.5fr' }}>
      {/* Expert Info & Slot Selection */}
      <div>
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{expert.name}</h1>
          <p style={{ color: 'var(--primary-color)', fontWeight: '600', marginBottom: '1rem' }}>{expert.category}</p>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)' }}>
            <span>💼 {expert.experience} years exp</span>
            <span>⭐ {expert.rating} rating</span>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Available Slots</h3>
          <div className="form-group">
            <label className="form-label">Select Date</label>
            <select 
              className="form-select" 
              value={selectedDate} 
              onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
            >
              {expert.availableSlots.map(day => (
                <option key={day.date} value={day.date}>{day.date}</option>
              ))}
            </select>
          </div>
          
          <div className="slot-grid">
            {currentDaySlots.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No slots available for this date.</p>
            ) : (
              currentDaySlots.map(slot => (
                <button
                  key={slot}
                  type="button"
                  className={`slot-btn ${selectedSlot === slot ? 'selected' : ''}`}
                  onClick={() => setSelectedSlot(slot)}
                >
                  {slot}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Booking Form */}
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Book Session</h2>
        
        {bookingMessage && (
          <div style={{ padding: '1rem', backgroundColor: '#D1FAE5', color: '#059669', borderRadius: '8px', marginBottom: '1.5rem' }}>
            {bookingMessage}
          </div>
        )}
        
        {bookingError && (
          <div style={{ padding: '1rem', backgroundColor: '#FEE2E2', color: '#B91C1C', borderRadius: '8px', marginBottom: '1.5rem' }}>
            {bookingError}
          </div>
        )}

        <form onSubmit={handleBookingSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input required type="text" name="userName" className="form-input" value={formData.userName} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input required type="email" name="userEmail" className="form-input" value={formData.userEmail} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input required type="tel" name="userPhone" className="form-input" value={formData.userPhone} onChange={handleInputChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Notes (Optional)</label>
            <textarea name="notes" rows="3" className="form-input" value={formData.notes} onChange={handleInputChange}></textarea>
          </div>
          
          <div style={{ marginTop: '2rem' }}>
            <p style={{ marginBottom: '1rem', fontWeight: '500' }}>
              Selected: {selectedDate || 'None'} {selectedSlot ? `at ${selectedSlot}` : ''}
            </p>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              disabled={bookingLoading || !selectedSlot || !selectedDate}
            >
              {bookingLoading ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpertDetail;
