const bcrypt = require('bcrypt');

async function hashPasswords() {
  const passwords = {
    'Admin123!': 'admin@lostandfound.com',
    'Staff123!': 'staff@lostandfound.com',
    'Viewer123!': 'viewer@lostandfound.com'
  };

  console.log('Generating bcrypt hashes...\n');

  for (const [password, email] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(password, 10);
    console.log(`-- ${email} (password: ${password})`);
    console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = '${email}';`);
    console.log('');
  }
}

hashPasswords();
