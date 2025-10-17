const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

// DB file
const dbPath = path.join(dataDir, 'database.sqlite');

// Connect to DB
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Error connecting to database', err);
  else console.log('✅ Connected to SQLite database (roles)');
});

// Create roles table if it doesn't exist
const createRolesTable = `
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL CHECK(name IN ('admin', 'user', 'guest'))
);
`;

db.run(createRolesTable, (err) => {
  if (err) console.error('Error creating roles table', err);
  else console.log('✅ Roles table ready');
});

// Export DB instance for controllers
module.exports = db;
