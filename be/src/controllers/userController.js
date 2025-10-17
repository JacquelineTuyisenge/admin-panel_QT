const db = require('../models/userModel');
const crypto = require('crypto');
const forge = require('node-forge');
const path = require('path');
const fs = require('fs');

// Generate RSA keypair once, store private key in memory
const keyPath = path.join(__dirname, '../data/private_key.pem');

let privateKey, publicKey;

if (fs.existsSync(keyPath)) {
  privateKey = fs.readFileSync(keyPath, 'utf8');
  publicKey = fs.readFileSync(path.join(__dirname, '../data/public_key.pem'), 'utf8');
} else {
  const keys = forge.pki.rsa.generateKeyPair(2048);
  privateKey = forge.pki.privateKeyToPem(keys.privateKey);
  publicKey = forge.pki.publicKeyToPem(keys.publicKey);

  fs.writeFileSync(keyPath, privateKey);
  fs.writeFileSync(path.join(__dirname, '../data/public_key.pem'), publicKey);
}

// ---------------- CREATE USER ----------------

exports.createUser = (req, res) => {
  const { email, role, status } = req.body;

  if (!email || !role || !status)
    return res.status(400).json({ message: 'email, role, and status are required' });

  const validRoles = ['admin', 'user', 'guest'];
  const validStatus = ['active', 'inactive'];

  if (!validRoles.includes(role)) return res.status(400).json({ message: 'Invalid role' });

  if (!validStatus.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  // Hash email and sign
  const hash = crypto.createHash('sha384').update(email).digest('hex');
  const rsaPrivateKey = forge.pki.privateKeyFromPem(privateKey);
  const md = forge.md.sha384.create();
  md.update(hash, 'utf8');

  const signature = forge.util.encode64(rsaPrivateKey.sign(md));

  const sql = `INSERT INTO users (email, role, status, signature) VALUES (?, ?, ?, ?)`;
  
  db.run(sql, [email, role, status, signature], function(err) {
    if (err) return res.status(500).json({ message: err.message });

    res.status(201).json({
      id: this.lastID,
      email,
      role,
      status,
      signature
    });
  });
};

// ---------------- GET ALL USERS ----------------
exports.getUsers = (req, res) => {
  db.all('SELECT * FROM users', (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
};

// ---------------- GET SINGLE USER ----------------
exports.getUserById = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!row) return res.status(404).json({ message: 'User not found' });
    res.json(row);
  });
};

// ---------------- UPDATE USER ----------------
exports.updateUser = (req, res) => {
  const { id } = req.params;
  const { email } = req.body;

  if (!email) return res.status(400).json({ message: 'Email is required' });

  // Check if email already exists
  const checkSql = 'SELECT * FROM users WHERE email = ? AND id != ?';
  db.get(checkSql, [email, id], (err, existingUser) => {
    if (err) return res.status(500).json({ message: err.message });
    if (existingUser) return res.status(400).json({ message: 'Email already in use' });

    // Get current user
    db.get('SELECT * FROM users WHERE id = ?', [id], (err, user) => {
      if (err) return res.status(500).json({ message: err.message });
      if (!user) return res.status(404).json({ message: 'User not found' });

      // Rehash email if changed
      const hash = crypto.createHash('sha384').update(email).digest('hex');
      const rsaPrivateKey = forge.pki.privateKeyFromPem(privateKey);
      const md = forge.md.sha384.create();
      md.update(hash, 'utf8');
      const signature = forge.util.encode64(rsaPrivateKey.sign(md));

      const sql = 'UPDATE users SET email = ?, signature = ? WHERE id = ?';
      db.run(sql, [email, signature, id], function (err) {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ id, email, signature, message: 'Email updated successfully' });
      });
    });
  });
};

// ---------------- DELETE USER ----------------
exports.deleteUser = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully', id });
  });
};

// ---------------- GET PUBLIC KEY ----------------
exports.getPublicKey = (req, res) => {
  res.type('text/plain').send(publicKey);
};
