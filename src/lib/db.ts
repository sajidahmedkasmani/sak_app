import mysql from 'mysql2/promise';

// Ek global connection pool banate hain taake baar baar connect na karna pade
export const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: { rejectUnauthorized: false } // Hostinger remote DB ke liye zaroori hai
});