const Booking = require('../models/Booking');

exports.createBooking = async (req, res) => {
  try {
    const { expertId, userName, userEmail, userPhone, date, timeSlot, notes } = req.body;

    // Basic validation
    if (!expertId || !userName || !userEmail || !userPhone || !date || !timeSlot) {
      return res.status(400).json({ error: 'Please provide all required fields' });
    }

    const newBooking = new Booking({
      expertId,
      userName,
      userEmail,
      userPhone,
      date,
      timeSlot,
      notes
    });

    await newBooking.save();

    // Emit socket event to notify clients about the booked slot
    const io = req.app.get('io');
    if (io) {
      io.emit('slotBooked', { expertId, date, timeSlot });
    }

    res.status(201).json({ message: 'Booking created successfully', booking: newBooking });
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate key error for compound index (Double booking)
      return res.status(409).json({ error: 'This time slot is already booked. Please choose another one.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error creating booking' });
  }
};

exports.getBookingsByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }

    const bookings = await Booking.find({ userEmail: email }).populate('expertId', 'name category').sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching bookings' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Pending', 'Confirmed', 'Completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const booking = await Booking.findByIdAndUpdate(id, { status }, { new: true });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.status(200).json({ message: 'Booking status updated', booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating booking status' });
  }
};
