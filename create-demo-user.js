const bcrypt = require('bcryptjs');

async function createHash() {
  const password = 'demo123';
  const hash = await bcrypt.hash(password, 12);
  console.log('Hash para senha "demo123":', hash);
}

createHash();
