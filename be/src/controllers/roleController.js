const db = require('../models/roleModel');

// ---------------- GET ALL ROLES ----------------
exports.getRoles = (req, res) => {
  db.all('SELECT * FROM roles', (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json(rows);
  });
};

// ---------------- CREATE ROLE ----------------
exports.createRole = (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Role name is required' });

  const validRoles = ['admin', 'user', 'guest'];
  if (!validRoles.includes(name)) return res.status(400).json({ message: 'Invalid role' });

  const sql = `INSERT INTO roles (name) VALUES (?)`;
  db.run(sql, [name], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.status(201).json({ id: this.lastID, name });
  });
};

// ---------------- GET SINGLE ROLE ----------------
exports.getRoleById = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM roles WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!row) return res.status(404).json({ message: 'Role not found' });
    res.json(row);
  });
};

// ---------------- UPDATE ROLE ----------------
exports.updateRole = (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  const validRoles = ['admin', 'user', 'guest'];
  if (!validRoles.includes(name)) return res.status(400).json({ message: 'Invalid role' });

  const sql = `UPDATE roles SET name = ? WHERE id = ?`;
  db.run(sql, [name, id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ id, name });
  });
};

// ---------------- DELETE ROLE ----------------
exports.deleteRole = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM roles WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ message: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Role not found' });
    res.json({ message: 'Role deleted successfully', id });
  });
};
