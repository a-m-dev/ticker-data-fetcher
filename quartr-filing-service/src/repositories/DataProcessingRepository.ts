import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { DataProcessingStatuses } from "../types";

const DataProcessingRepositoryImpl = () => {
  const insertProcessingCompanyDataRecord = async (
    ticker: string,
    status: DataProcessingStatuses,
  ) => {
    try {
      const query = `
        INSERT INTO ${TABLE_NAMES.DATA_PROCESSING} (ticker_id, processing_status)
        VALUES ($1, $2)
        RETURNING *;
      `;

      const result = await DatabaseClient.query(query, [ticker, status]);

      console.error(
        `[DataProcessing Repository]: inserted ${result.rowCount} items`,
      );
    } catch (error) {
      console.log(error);
      console.error("[DataProcessing Repository]: Error fetching filings");
    }
  };

  return { insertProcessingCompanyDataRecord };
};

const DataProcessingRepository = DataProcessingRepositoryImpl();
export default DataProcessingRepository;
