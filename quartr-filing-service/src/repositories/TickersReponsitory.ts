import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { Ticker, TickerRecord } from "../types";

const TickersRepositoryImpl = () => {
  const getCurrentTickersCount = async (): Promise<number> => {
    try {
      const query = `
        SELECT COUNT(*)
        FROM ${TABLE_NAMES.TICKERS}
      `;

      const result = await DatabaseClient.query(query);

      return Number(result.rows[0].count);
    } catch (error) {
      console.error(`[Tickers Repository]: Error fetching count of tickers`);
      throw error;
    }
  };

  const insertBatchOfTickers = async (tickersList: Record<string, Ticker>) => {
    try {
      // TODO:
      // think about duplicates!
      const rows = Object.values(tickersList);

      const query = `
        INSERT INTO ${TABLE_NAMES.TICKERS} (cik, ticker, title)
        SELECT * FROM unnest($1::int[], $2::text[], $3::text[])
        ON CONFLICT (ticker) DO NOTHING
        RETURNING id;
      `;

      const result = await DatabaseClient.query(query, [
        rows.map((t) => t.cik_str),
        rows.map((t) => t.ticker),
        rows.map((t) => t.title),
      ]);

      console.log(
        `[Tickers Repository]: Inserted batch of tickers into db, ${result.rowCount} items added!`,
      );
    } catch (error) {
      console.log(
        "[Tickers Repository]: Failed to store batch of tickers list!",
      );
      throw error;
    }
  };

  const getCompanyTickerData = async (
    ticker: string,
  ): Promise<TickerRecord> => {
    try {
      const query = `
        SELECT * FROM tickers
        WHERE ticker = $1
      `;

      const result = await DatabaseClient.query(query, [ticker]);

      return result.rows[0];
    } catch (error) {
      console.log("[Tickers Repository]: Failed get ticker data");
      throw error;
    }
  };

  return { getCurrentTickersCount, insertBatchOfTickers, getCompanyTickerData };
};

const TickersRepository = TickersRepositoryImpl();
export default TickersRepository;
