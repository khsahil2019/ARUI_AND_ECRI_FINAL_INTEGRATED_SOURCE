import { query } from '../db/index.js';

async function listUsers() {
  const users = await query('SELECT id, email, role, institution_id FROM users LIMIT 5');
  console.log('Sample Users:', users.rows);
  const asms = await query(`
    SELECT a.id, a.product_code, a.title, i.name as inst_name 
    FROM assessments a 
    JOIN institutions i ON i.id = a.institution_id 
    ORDER BY a.created_at DESC LIMIT 5
  `);
  console.log('Recent Assessments with institutions:', asms.rows);
  process.exit(0);
}

listUsers().catch(console.error);
