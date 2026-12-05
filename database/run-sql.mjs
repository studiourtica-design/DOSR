// Runs a whole SQL file against TiDB Cloud in one go (useful when the web SQL Editor
// only runs one statement at a time).
//
//   npm install mysql2
//   TIDB_HOST=... TIDB_USER=... TIDB_PASSWORD=... node run-sql.mjs dosr-setup.sql
//
// Optional: TIDB_PORT (default 4000). TIDB_USER is the full username from the Connect
// dialog, including the prefix (for example 3pTAoNNegb47Uc8.root).

import fs from 'node:fs';
import mysql from 'mysql2/promise';

const { TIDB_HOST, TIDB_PORT = '4000', TIDB_USER, TIDB_PASSWORD } = process.env;
const file = process.argv[2] || 'dosr-setup.sql';

if (!TIDB_HOST || !TIDB_USER || !TIDB_PASSWORD) {
  console.error('Set TIDB_HOST, TIDB_USER and TIDB_PASSWORD, then run again.');
  process.exit(1);
}

const sql = fs.readFileSync(file, 'utf8');

const conn = await mysql.createConnection({
  host: TIDB_HOST,
  port: Number(TIDB_PORT),
  user: TIDB_USER,
  password: TIDB_PASSWORD,
  ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }, // TiDB Cloud requires TLS
  multipleStatements: true,
});

try {
  await conn.query(sql);
  const [tables] = await conn.query('SHOW TABLES FROM dosr');
  console.log(`Done. The dosr database now has ${tables.length} tables.`);
} catch (err) {
  console.error('Failed:', err.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
