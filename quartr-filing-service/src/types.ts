import z from "zod";

export type Ticker = {
  cik_str: number;
  ticker: string;
  title: string;
};

export type FilingsData = {
  id: number;
  ticker_id: number;
  accession_number: string;
  filing_date: string;
  report_date: string;
  acceptance_date_time: string;
  act: string;
  form: string;
  file_number: string;
  film_number: string;
  items: string;
  core_type: string;
  size: number;
  is_xbrl: boolean;
  is_inline_xbrl: boolean;
  is_xbrl_numeric: boolean;
  primary_document: string;
  primary_doc_description: string;
};

export type FilingWithUrl = FilingsData & { document_url: string };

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
