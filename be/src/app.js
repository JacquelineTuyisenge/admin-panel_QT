require('./models/userModel');

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(express.json());

// Connect to SQLite database
const dbPath = path.join(__dirname, 'data', 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Error connecting to database', err);
  else console.log('✅ Connected to SQLite database');
});

// Make DB accessible in all routes
app.use((req, res, next) => {
  req.db = db;
  next();
});

// Import routes
const userRoutes = require('./routes/users');
const authRoutes = require('./routes/authRoute');

// Use routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
