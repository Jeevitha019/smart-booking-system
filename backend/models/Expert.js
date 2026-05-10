const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  experience: { type: Number, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  availableSlots: [
    {
      date: { type: String, required: true }, // Format: YYYY-MM-DD
      slots: [{ type: String }] // Array of time strings, e.g., "10:00 AM", "11:00 AM"
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Expert', expertSchema);
