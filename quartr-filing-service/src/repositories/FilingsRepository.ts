import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { FilingsData } from "../types";

const FilingRepositoryImpl = () => {
  const getFilingsBasedOnTicker = async (
    ticker: string,
    limit: number = 10,
    page: number = 1,
  ): Promise<FilingsData[]> => {
    try {
      const query = `
        SELECT f.*
        FROM ${TABLE_NAMES.FILINGS} f
        JOIN ${TABLE_NAMES.TICKERS} t ON t.id = f.ticker_id 
        WHERE t.ticker = $1
        ORDER BY f.filing_date DESC, f.id DESC
        LIMIT $2
        OFFSET $3
      `;

      const offset = (page - 1) * limit;

      const result = await DatabaseClient.query(query, [ticker, limit, offset]);

      return result.rows;
    } catch (error) {
      console.log(error);
      console.error(`[Filings Repository]: Error fetching filings`);
      return [];
    }
  };

  return { getFilingsBasedOnTicker };
};

const FilingRepository = FilingRepositoryImpl();
export default FilingRepository;
