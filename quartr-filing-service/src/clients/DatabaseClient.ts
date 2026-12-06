import {
  Pool,
  PoolConfig,
  QueryConfig,
  QueryConfigValues,
  QueryResult,
} from "pg";
import { PG_DB_NAME, PG_HOST, PG_PASS, PG_PORT, PG_USER } from "../configs";

const connectionConfig: PoolConfig = {
  user: PG_USER,
  host: PG_HOST,
  password: PG_PASS,
  database: PG_DB_NAME,
  port: PG_PORT,
};

type PostgresInstanceResult = {
  connect: () => Promise<void>;
  close: () => Promise<void>;
  query: (
    sql: string | QueryConfig<any[]>,
    params?: QueryConfigValues<any[]>,
  ) => Promise<QueryResult<any>>;
};

const PostgresInstance = (): PostgresInstanceResult => {
  let pool: Pool | null = null;

  const connect = async () => {
    try {
      console.log("[DB]: Connecting...");
      console.log("[DB]: Connection config", connectionConfig);
      pool = new Pool(connectionConfig);
      const findDBNameQuery = await pool.query("SELECT current_database()");
      console.log(
        `[DB]: Connected to ${findDBNameQuery.rows[0].current_database} database!`,
      );
    } catch (error) {
      console.log(error);
      console.log("[DB]: failed to connect to PG database!");
    }
  };

  const close = async () => {
    if (!pool) {
      throw new Error("[DB]: there is not connection pool established!");
    }
    pool.end();
  };

  const query = async (
    sql: string | QueryConfig<any[]>,
    params?: QueryConfigValues<any[]>,
  ) => {
    if (!pool) {
      throw new Error("[DB]: there is not connection pool established!");
    }
    return pool.query(sql, params);
  };

  return {
    connect,
    close,
    query,
  };
};

const DatabaseClient = PostgresInstance();

export default DatabaseClient;
