import * as bcrypt from 'bcrypt';

/**
 * Generate bcrypt password hashes for seed data
 * Run with: npx ts-node scripts/generate-passwords.ts
 */

async function generatePasswordHashes() {
  const passwords = {
    admin: 'Admin123!',
    staff: 'Staff123!',
    viewer: 'Viewer123!',
  };

  console.log('Generated Password Hashes for Seed Data:\n');
  console.log('Copy these into database/seed.sql\n');
  console.log('='.repeat(80));

  for (const [user, password] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(password, 10);
    console.log(`\n${user.toUpperCase()}:`);
    console.log(`  Password: ${password}`);
    console.log(`  Hash: ${hash}`);
  }

  console.log('\n' + '='.repeat(80));
}

generatePasswordHashes().catch(console.error);
