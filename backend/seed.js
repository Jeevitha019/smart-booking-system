const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Expert = require('./models/Expert');
const Booking = require('./models/Booking');

dotenv.config();

// Default connection string if not in .env
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/expert_booking';

connectDB();

const generateSlots = () => {
  const dates = [];
  const today = new Date();
  
  for (let i = 1; i <= 5; i++) {
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + i);
    const dateStr = futureDate.toISOString().split('T')[0];
    dates.push({
      date: dateStr,
      slots: ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM"]
    });
  }
  return dates;
};

const expertsData = [
  {
    name: 'Dr. Jane Smith',
    category: 'Health',
    experience: 12,
    rating: 4.8,
    availableSlots: generateSlots()
  },
  {
    name: 'John Doe',
    category: 'Technology',
    experience: 8,
    rating: 4.5,
    availableSlots: generateSlots()
  },
  {
    name: 'Alice Johnson',
    category: 'Finance',
    experience: 15,
    rating: 4.9,
    availableSlots: generateSlots()
  },
  {
    name: 'Bob Williams',
    category: 'Technology',
    experience: 5,
    rating: 4.2,
    availableSlots: generateSlots()
  },
  {
    name: 'Dr. Emily Chen',
    category: 'Health',
    experience: 20,
    rating: 5.0,
    availableSlots: generateSlots()
  }
];

const importData = async () => {
  try {
    await Expert.deleteMany();
    await Booking.deleteMany();

    await Expert.insertMany(expertsData);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

importData();
