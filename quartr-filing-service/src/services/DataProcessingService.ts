import DataProcessingRepository from "../repositories/DataProcessingRepository";
import { DataProcessingStatuses } from "../types";
import TickersService from "./TickersService";

const DataProcessingService = () => {
  const shouldStoreCompanyTickerAsProcessing = async (
    tickerId: number,
    status: DataProcessingStatuses,
  ) => {
    // 1. check if company is already in processing -> if so return false
    const companyDataFetchingStatus =
      await DataProcessingRepository.getCompanyDataFetchingRecord(tickerId);

    if (companyDataFetchingStatus.processing_status === "PROCESSING") {
      return false;
    }

    // 2. if not, store it and return true
    await DataProcessingRepository.insertProcessingCompanyDataRecord(
      tickerId,
      status,
    );

    return true;
  };

  const processCompanyFilingsData = async (ticker: string) => {
    // 1. get ticker
    const tickerData = await TickersService.getCompanyTickerData(ticker);

    // 2. check if company is already processing?
    const shouldPublishMessage = await shouldStoreCompanyTickerAsProcessing(
      tickerData.id,
      "PROCESSING",
    );

    if (shouldPublishMessage) {
      // TODO:
      // 3. publish message to rabbit -> worker will pick this message up!
    }

    // otherwise do nothing, data is already in queue to be processed!
  };

  return {
    shouldStoreCompanyTickerAsProcessing,
    processCompanyFilingsData,
  };
};

export default DataProcessingService();
