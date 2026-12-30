const { execute } = require('./db');

// Mock/fake listings and demo users have been removed so only real Discord users and real submissions appear.
async function seedDatabase() {
  const mockUserIds = ['100000000000000001', '100000000000000002', '100000000000000003'];
  for (const id of mockUserIds) {
    await execute('DELETE FROM listings WHERE owner_id = ?', [id]);
    await execute('DELETE FROM users WHERE id = ?', [id]);
  }
  await execute(
    "UPDATE users SET role = 'owner', verified = 1 WHERE LOWER(username) IN ('rox_gamingyt._89676', 'daring_lynx_05522')"
  );
}

module.exports = { seedDatabase };
