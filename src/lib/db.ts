import mysql from "mysql2/promise";

// Reuse one pool across hot reloads in dev so we don't exhaust connections.
const globalForDb = globalThis as unknown as { __lifeOsPool?: mysql.Pool };

export const pool =
  globalForDb.__lifeOsPool ??
  mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    dateStrings: true, // DATE columns come back as 'YYYY-MM-DD' (no timezone drift)
    // Remote hosts like Hostinger need SSL; set DB_SSL=false for local MySQL.
    ssl: process.env.DB_SSL === "false" ? undefined : { rejectUnauthorized: false },
  });

if (process.env.NODE_ENV !== "production") globalForDb.__lifeOsPool = pool;
