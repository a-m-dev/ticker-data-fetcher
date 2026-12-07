export const TABLE_NAMES = {
  TICKERS: "tickers",
  DATA_PROCESSING: "data_processing",
  FILINGS: "filings",
};

export const RABBIT_MSG_TYPES = {
  REQUEST_INITIAL_DATA_FETCH_FOR_TICKER: "RequestInitialDataFetchingForATicker",
  REQUEST_FOLLOWUP_BATCHES_OF_DATA_FOR_COMPANY_FILINGS:
    "RequestFollowupBatchesOfDataForComapnyFilings",
};
