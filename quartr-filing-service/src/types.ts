import z from "zod";

export type Ticker = {
  cik_str: number;
  ticker: string;
  title: string;
};

export type FilingsData = {};

export type DataProcessingStatuses = "PROCESSING" | "DONE" | "SYNCING";
