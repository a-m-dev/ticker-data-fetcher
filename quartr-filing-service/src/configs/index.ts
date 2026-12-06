export const SERVER_PORT = process.env.SERVER_PORT || 3000;

// Database
export const PG_HOST = process.env.PG_HOST;
export const PG_DB_NAME = process.env.PG_DB_NAME;
export const PG_USER = process.env.PG_USER;
export const PG_PASS = process.env.PG_PASS;
export const PG_PORT = process.env.PG_PORT
  ? parseInt(process.env.PG_PORT)
  : 5433;
