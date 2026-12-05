// Creates the first account: Director, Administrative division (DOSR-AD-DR-001).
// It runs once, after schema.sql and seed.sql. The password comes from an environment
// variable and is stored as a bcrypt hash, so no password or hash is written in this file.
//
//   npm install mysql2 bcryptjs
//   TIDB_HOST=... TIDB_USER=... TIDB_PASSWORD=... ADMIN_PASSWORD='a long password' node seed-admin.mjs
//
// Optional: TIDB_PORT (default 4000), TIDB_DATABASE (default dosr), ADMIN_NAME (default System Director).

import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

const {
  TIDB_HOST,
  TIDB_PORT = '4000',
  TIDB_USER,
  TIDB_PASSWORD,
  TIDB_DATABASE = 'dosr',
  ADMIN_NAME = 'System Director',
  ADMIN_PASSWORD,
} = process.env;

if (!TIDB_HOST || !TIDB_USER || !TIDB_PASSWORD || !ADMIN_PASSWORD) {
  console.error('Set TIDB_HOST, TIDB_USER, TIDB_PASSWORD and ADMIN_PASSWORD, then run again.');
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 12) {
  console.error('ADMIN_PASSWORD must be at least 12 characters.');
  process.exit(1);
}

const conn = await mysql.createConnection({
  host: TIDB_HOST,
  port: Number(TIDB_PORT),
  user: TIDB_USER,
  password: TIDB_PASSWORD,
  database: TIDB_DATABASE,
  ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }, // TiDB Cloud requires TLS
});

const idOf = async (table, code) => {
  const [rows] = await conn.query(`SELECT id FROM ${table} WHERE code = ?`, [code]);
  return rows[0]?.id;
};

try {
  const divisionId = await idOf('divisions', 'AD');
  const rankId = await idOf('ranks', 'DR');
  const roleId = await idOf('roles', 'ADMIN');
  const clearanceId = await idOf('clearance_levels', 'L6');
  if (!divisionId || !rankId || !roleId || !clearanceId) {
    throw new Error('Master data is missing. Run schema.sql and seed.sql first.');
  }

  await conn.beginTransaction();

  await conn.query(
    `INSERT INTO personnel_code_counters (division_id, rank_id, last_seq) VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE last_seq = last_seq + 1`,
    [divisionId, rankId],
  );
  const [[counter]] = await conn.query(
    'SELECT last_seq FROM personnel_code_counters WHERE division_id = ? AND rank_id = ?',
    [divisionId, rankId],
  );
  const code = `DOSR-AD-DR-${String(counter.last_seq).padStart(3, '0')}`;

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await conn.query(
    `INSERT INTO personnel
       (personnel_code, character_name, password_hash, division_id, rank_id, role_id, clearance_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [code, ADMIN_NAME, hash, divisionId, rankId, roleId, clearanceId],
  );

  await conn.commit();
  console.log(`Created ${code}. Log in with that code and the password you set.`);
} catch (err) {
  await conn.rollback();
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
