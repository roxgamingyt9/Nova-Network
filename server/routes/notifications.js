const express = require('express');
const { queryAll, execute } = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const notifications = queryAll(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50',
    [req.user.id]
  );
  res.json({ notifications });
});

router.post('/read-all', requireAuth, (req, res) => {
  execute('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
  res.json({ ok: true });
});

router.post('/:id/read', requireAuth, (req, res) => {
  execute('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [
    req.params.id,
    req.user.id
  ]);
  res.json({ ok: true });
});

module.exports = router;
