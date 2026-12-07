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

  const updateCompanyDataFetchingRecord = async (
    tickerId: number,
    status: DataProcessingStatuses,
  ) => {
    try {
      const query = `
        UPDATE ${TABLE_NAMES.DATA_PROCESSING}
        SET processing_status = $2
        WHERE ticker_id = $1
        RETURNING *;
      `;

      const result = await DatabaseClient.query(query, [tickerId, status]);

      return result.rows[0];
    } catch (error) {
      console.error(
        "[DataProcessing Repository]: Error updating data processing record",
      );
      throw error;
    }
  };

  return { getCompanyDataFetchingRecord, updateCompanyDataFetchingRecord };
};

const DataProcessingRepository = DataProcessingRepositoryImpl();
export default DataProcessingRepository;
