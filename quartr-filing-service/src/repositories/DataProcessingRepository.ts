import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { DataFetchingRecord, DataProcessingStatuses } from "../types";

const DataProcessingRepositoryImpl = () => {
  const getCompanyDataFetchingRecord = async (
    tickerId: number,
  ): Promise<DataFetchingRecord> => {
    try {
      const query = `
        SELECT * FROM ${TABLE_NAMES.DATA_PROCESSING}
        WHERE ticker_id = $1
      `;

      const result = await DatabaseClient.query(query, [tickerId]);

      return result.rows[0];
    } catch (error) {
      console.error(
        "[DataProcessing Repository]: Error fetching data processing record",
      );
      throw error;
    }
  };

  const insertProcessingCompanyDataRecord = async (
    tickerId: number,
    status: DataProcessingStatuses,
  ) => {
    try {
      const query = `
        INSERT INTO ${TABLE_NAMES.DATA_PROCESSING} (ticker_id, processing_status)
        VALUES ($1, $2)
        RETURNING *;
      `;

      const result = await DatabaseClient.query(query, [tickerId, status]);

      console.error(
        `[DataProcessing Repository]: inserted ${result.rowCount} items`,
      );
    } catch (error) {
      console.error(
        "[DataProcessing Repository]: Error inserting data processing record",
      );
      throw error;
    }
  };

  return { getCompanyDataFetchingRecord, insertProcessingCompanyDataRecord };
};

const DataProcessingRepository = DataProcessingRepositoryImpl();
export default DataProcessingRepository;
