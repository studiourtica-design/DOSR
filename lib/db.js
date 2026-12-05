import mysql from 'mysql2/promise';

const g = globalThis;

// One pool per server instance. TiDB Cloud requires TLS.
export const pool =
  g.__dosrPool ??
  (g.__dosrPool = mysql.createPool({
    host: process.env.TIDB_HOST,
    port: Number(process.env.TIDB_PORT || 4000),
    user: process.env.TIDB_USER,
    password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE || 'dosr',
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectionLimit: 5,
    enableKeepAlive: true,
  }));

export async function q(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}
