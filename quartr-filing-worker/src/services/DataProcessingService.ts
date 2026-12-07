import DataProcessingRepository from "../repositories/DataProcessingRepository";
import { DataProcessingStatuses } from "../types";

export const DataProcessingService = () => {
  const updateCompanyDataFetchingStatusRecord = async (
    tickerId: number,
    status: DataProcessingStatuses,
  ) => {
    // 1. find if data processing is already set as done
    const dataFetchingRecord =
      await DataProcessingRepository.getCompanyDataFetchingRecord(tickerId);

    // 2. update if still processing
    if (dataFetchingRecord.processing_status === "PROCESSING") {
      await DataProcessingRepository.updateCompanyDataFetchingRecord(
        tickerId,
        status,
      );
    } else {
      // no thing to do here!
    }
  };

  return {
    updateCompanyDataFetchingStatusRecord,
  };
};

export default DataProcessingService();
