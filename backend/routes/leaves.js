const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { protect, managerOnly } = require('../middleware/auth');

const formatLeave = (row) => ({
  _id: row.id,
  leaveType: row.leave_type,
  startDate: row.start_date,
  endDate: row.end_date,
  totalDays: row.total_days,
  reason: row.reason,
  status: row.status,
  managerComment: row.manager_comment || '',
  createdAt: row.created_at,
  reviewedAt: row.reviewed_at,
  employee: row.emp_id ? { _id: row.emp_id, name: row.emp_name, email: row.emp_email, department: row.emp_dept } : null,
  reviewedBy: row.mgr_name ? { name: row.mgr_name } : null,
});

const leaveQuery = `
  SELECT l.*, 
    e.id as emp_id, e.name as emp_name, e.email as emp_email, e.department as emp_dept,
    m.name as mgr_name
  FROM leaves l
  LEFT JOIN users e ON l.employee_id = e.id
  LEFT JOIN users m ON l.reviewed_by = m.id
`;

router.post('/', protect, async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;
  const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;

  if (days < 1) return res.status(400).json({ message: 'Invalid date range' });

  const balanceCol = { vacation: 'vacation_balance', sick: 'sick_balance', personal: 'personal_balance', unpaid: 'unpaid_balance' };

  try {
    if (leaveType !== 'unpaid') {
      const [rows] = await pool.query(`SELECT ${balanceCol[leaveType]} as bal FROM users WHERE id = ?`, [req.user.id]);
      if (rows[0].bal < days) return res.status(400).json({ message: `Insufficient ${leaveType} balance` });
    }

    const [result] = await pool.query(
      'INSERT INTO leaves (employee_id, leave_type, start_date, end_date, total_days, reason) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, leaveType, startDate, endDate, days, reason]
    );

    const [rows] = await pool.query(`${leaveQuery} WHERE l.id = ?`, [result.insertId]);
    res.status(201).json(formatLeave(rows[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    let q = leaveQuery;
    const params = [];
    if (req.user.role !== 'manager') {
      q += ' WHERE l.employee_id = ?';
      params.push(req.user.id);
    }
    q += ' ORDER BY l.created_at DESC';
    const [rows] = await pool.query(q, params);
    res.json(rows.map(formatLeave));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/calendar', protect, async (req, res) => {
  try {
    const [rows] = await pool.query(`${leaveQuery} WHERE l.status = 'approved' ORDER BY l.start_date ASC`);
    res.json(rows.map(formatLeave));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/review', protect, managerOnly, async (req, res) => {
  const { status, managerComment } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Leave not found' });
    const leave = rows[0];
    if (leave.status !== 'pending') return res.status(400).json({ message: 'Already reviewed' });

    await pool.query(
      'UPDATE leaves SET status = ?, manager_comment = ?, reviewed_by = ?, reviewed_at = NOW() WHERE id = ?',
      [status, managerComment || '', req.user.id, req.params.id]
    );

    if (status === 'approved') {
      const col = { vacation: 'vacation_balance', sick: 'sick_balance', personal: 'personal_balance', unpaid: 'unpaid_balance' }[leave.leave_type];
      if (col) {
        await pool.query(`UPDATE users SET ${col} = GREATEST(0, ${col} - ?) WHERE id = ?`, [leave.total_days, leave.employee_id]);
      }
    }

    const [updated] = await pool.query(`${leaveQuery} WHERE l.id = ?`, [req.params.id]);
    res.json(formatLeave(updated[0]));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM leaves WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Leave not found' });
    if (rows[0].employee_id !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    if (rows[0].status !== 'pending') return res.status(400).json({ message: 'Cannot cancel reviewed leave' });
    await pool.query('DELETE FROM leaves WHERE id = ?', [req.params.id]);
    res.json({ message: 'Leave cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
