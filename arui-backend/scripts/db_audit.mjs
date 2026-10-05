import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({ path: '/Users/sahilkhan/FlutterDev/ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE/arui-backend/.env' });

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function runAudit() {
  try {
    const ver = await pool.query('SELECT version()');
    console.log('--- POSTGRESQL ENGINE ---');
    console.log(ver.rows[0].version);

    const tablesRes = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);

    console.log('\n--- TABLES & RECORD COUNTS ---');
    const tableStats = [];
    for (const row of tablesRes.rows) {
      const countRes = await pool.query(`SELECT count(*) as cnt FROM "${row.table_name}"`);
      tableStats.push({ table: row.table_name, count: Number(countRes.rows[0].cnt) });
      console.log(`${row.table_name.padEnd(35)}: ${countRes.rows[0].cnt} records`);
    }

    const schemaRes = await pool.query(`
      SELECT table_name, column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      ORDER BY table_name, ordinal_position;
    `);

    console.log('\n--- DATA TYPES USED IN DATABASE ---');
    const types = {};
    for (const c of schemaRes.rows) {
      types[c.data_type] = (types[c.data_type] || 0) + 1;
    }
    for (const [t, n] of Object.entries(types)) {
      console.log(`${t.padEnd(25)}: used across ${n} columns`);
    }

    // Check indexes
    const idxRes = await pool.query(`
      SELECT indexname, tablename, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `);
    console.log(`\nTotal indexes defined: ${idxRes.rows.length}`);

    await pool.end();
  } catch (err) {
    console.error('Audit failed:', err);
    await pool.end();
  }
}

runAudit();
