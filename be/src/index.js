const db = require('./app');

// Create Users table if it doesn't existd

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            role TEXT NOT NULL,
            status TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now'))
    )`, (err) => {
        if (err) {
            console.error('Could not create Users table', err);
        } else {
            console.log('Users table ready');
        }
    });
});

db.close();