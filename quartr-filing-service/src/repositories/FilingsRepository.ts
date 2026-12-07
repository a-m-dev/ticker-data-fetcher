import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { FilingsData } from "../types";

const FilingRepositoryImpl = () => {
  const getFilingsBasedOnTicker = async (
    ticker: string,
    form_type: string,
    limit: number = 10,
    page: number = 1,
  ): Promise<FilingsData[]> => {
    try {
      const query = `
        SELECT f.*
        FROM ${TABLE_NAMES.FILINGS} f
        JOIN ${TABLE_NAMES.TICKERS} t ON t.id = f.ticker_id 
        WHERE t.ticker = $1
          AND ($2::text IS NULL OR f.form = $2)
        ORDER BY f.filing_date DESC, f.id DESC
        LIMIT $3
        OFFSET $4
      `;

      const offset = (page - 1) * limit;

      const result = await DatabaseClient.query(query, [
        ticker,
        form_type || null,
        limit,
        offset,
      ]);

      return result.rows;
    } catch (error) {
      console.log(error);
      console.error(`[Filings Repository]: Error fetching filings`);
      throw error;
    }
  };

  const getSummaryForSetOfTickers = async (tickers: string[]) => {
    try {
      const query = `
        SELECT
          t.ticker,
          f.form,
          COUNT(*) AS filing_count,
          MAX(CASE WHEN f.form = '10-K' THEN f.filing_date END) AS latest_10k_date
        FROM tickers t
        LEFT JOIN filings f ON f.ticker_id = t.id
        WHERE t.ticker = ANY($1::text[])
          AND (f.filing_date >= CURRENT_DATE - INTERVAL '12 months' OR f.id IS NULL)
        GROUP BY t.ticker, f.form
        ORDER BY t.ticker, f.form;
      `;

      const result = await DatabaseClient.query(query, [tickers]);

      return result.rows;
    } catch (error) {
      console.log(error);
      console.error(`[Filings Repository]: Error fetching summary`);
      throw error;
    }
  };

  return { getFilingsBasedOnTicker, getSummaryForSetOfTickers };
};

const FilingRepository = FilingRepositoryImpl();
export default FilingRepository;
