import z from "zod";

export type Ticker = {
  cik_str: number;
  ticker: string;
  title: string;
};

export type FilingsData = {};

export type DataProcessingStatuses = "PROCESSING" | "DONE" | "SYNCING";

// DB Records
export type TickerRecord = {
  id: number;
  cik: number;
  ticker: string;
  title: string;
};

export type DataFetchingRecord = {
  id: number;
  ticker_id: number;
  processing_status: DataProcessingStatuses;
};
