const db = require('../models/userModel');
const crypto = require('crypto');
const forge = require('node-forge');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');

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

// ---------------- REGISTER ----------------
exports.register = (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  // Check if email already exists
  const checkSql = `SELECT * FROM users WHERE email = ?`;
  db.get(checkSql, [email], (err, row) => {
    if (err) return res.status(500).json({ message: err.message });
    if (row) return res.status(400).json({ message: 'Email already registered' });

    // Default role = guest, status active
    const role_id = 3; 
    const status = 'active';

    const hash = crypto.createHash('sha384').update(email).digest('hex');
    const rsaPrivateKey = forge.pki.privateKeyFromPem(privateKey);
    const md = forge.md.sha384.create();
    md.update(hash, 'utf8');
    const signature = forge.util.encode64(rsaPrivateKey.sign(md));

    const insertSql = `INSERT INTO users (email, role_id, status, signature) VALUES (?, ?, ?, ?)`;
    db.run(insertSql, [email, role_id, status, signature], function(err) {
      if (err) return res.status(500).json({ message: err.message });

      // generate JWT
      const token = jwt.sign(
        { id: this.lastID, email, role_id },
        process.env.ACCESS_TOKEN_KEY || 'secret',
        { expiresIn: '1h' }
      );

      res.status(201).json({ 
        id: this.lastID, 
        email, 
        role_id, 
        status, 
        token, 
        message: 'Registration successful' 
      });
    });
  });
};


// ---------------- LOGIN ----------------
exports.login = (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email is required' });

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.ACCESS_TOKEN_KEY || 'secret',
      { expiresIn: '1h' }
    );

    res.json({ id: user.id, email: user.email, role: user.role, token, message: 'Login successful' });
  });
};
// ---------------- LOGOUT ----------------
exports.logout = (req, res) => {
  res.json({ message: 'Logout successful on client side by deleting the token' });
};