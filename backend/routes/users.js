const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, managerOnly } = require('../middleware/auth');

router.get('/', protect, managerOnly, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email, role, department, vacation_balance, sick_balance, personal_balance, unpaid_balance FROM users ORDER BY name');
    const users = rows.map(r => ({
      _id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      department: r.department,
      leaveBalance: { vacation: r.vacation_balance, sick: r.sick_balance, personal: r.personal_balance, unpaid: r.unpaid_balance }
    }));
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
