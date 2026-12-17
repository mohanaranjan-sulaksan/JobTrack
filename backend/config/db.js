
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    // Use Neon when DATABASE_URL is available.
    // Otherwise, use your existing local PostgreSQL settings.
    connectionString: process.env.DATABASE_URL || undefined,

    user: process.env.DATABASE_URL ? undefined : process.env.DB_USER,
    host: process.env.DATABASE_URL ? undefined : process.env.DB_HOST,
    database: process.env.DATABASE_URL ? undefined : process.env.DB_NAME,
    password: process.env.DATABASE_URL ? undefined : process.env.DB_PASSWORD,
    port: process.env.DATABASE_URL ? undefined : process.env.DB_PORT,

    // SSL is required for the hosted Neon database.
    ssl: process.env.DATABASE_URL
        ? { rejectUnauthorized: false }
        : false
});

pool.connect()
    .then(client => {
        console.log("PostgreSQL connected successfully!");
        client.release();
    })
    .catch(error => {
        console.error("Database connection failed:", error.message);
    });

module.exports = pool;
