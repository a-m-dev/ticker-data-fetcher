export const SERVER_PORT = process.env.SERVER_PORT || 4010;

// Database
export const PG_HOST = process.env.PG_HOST;
export const PG_DB_NAME = process.env.PG_DB_NAME;
export const PG_USER = process.env.PG_USER;
export const PG_PASS = process.env.PG_PASS;
export const PG_PORT = process.env.PG_PORT
  ? parseInt(process.env.PG_PORT)
  : 5433;

// Sec Gov urls
export const SEC_GOV_URL = process.env.SEC_GOV_URL || "https://sec.gov";
export const DATA_SEC_GOV_URL =
  process.env.DATA_SEC_GOV_URL || "https://data.sec.gov";

// Rabbit
const { RABBIT_HOST, RABBIT_PORT, RABBIT_USER, RABBIT_PASS } = process.env;

// 'amqp://guest:guest@localhost:5672'
export const RABBITMQ_CONNECTION_STRING = `amqp://${RABBIT_USER}:${RABBIT_PASS}@${RABBIT_HOST}:${RABBIT_PORT}`;
export const RABBITMQ_INITIAL_REQ_QUEUE =
  process.env.RABBIT_INITIAL_REQ_QUEUE ?? "";
export const RABBIT_FOLLOWUP_REQS_QUEUE =
  process.env.RABBIT_FOLLOWUP_REQS_QUEUE ?? "";
