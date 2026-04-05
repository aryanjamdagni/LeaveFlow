const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.query('SELECT id, name, email, role, department, vacation_balance, sick_balance, personal_balance, unpaid_balance FROM users WHERE id = ?', [decoded.id]);
    if (!rows.length) return res.status(401).json({ message: 'User not found' });
    req.user = rows[0];
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid' });
  }
};

const managerOnly = (req, res, next) => {
  if (req.user?.role !== 'manager') return res.status(403).json({ message: 'Manager access required' });
  next();
};

module.exports = { protect, managerOnly };
