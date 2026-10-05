import pg from 'pg';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const pool = new pg.Pool({ connectionString: 'postgres://sahilkhan@localhost:5432/arui_db' });

async function rotate() {
  const newSecretPass = crypto.randomBytes(24).toString('base64url') + '!A9z';
  const newHash = await bcrypt.hash(newSecretPass, 10);
  
  const res = await pool.query(
    'UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING id, email',
    [newHash, 'admin@kmc-lucknow.edu']
  );
  
  console.log('Rotated user credentials:', res.rows);
  const verify = await pool.query('SELECT id, email, password_hash FROM users WHERE email = $1', ['admin@kmc-lucknow.edu']);
  console.log('Verified updated record. User ID:', verify.rows[0]?.id);
  console.log('New hash prefix:', verify.rows[0]?.password_hash?.substring(0, 15));
  await pool.end();
}

rotate().catch(e => { console.error(e); process.exit(1); });
