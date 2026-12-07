import z from "zod";

export type TickerMessagePayload = {
  id: number;
  cik: number;
  ticker: string;
  title: string;
};

export type CompanyFiling = {
  accessionNumber: string[];
  filingDate: string[];
  reportDate: string[];
  acceptanceDateTime: string[];
  act: string[];
  form: string[];
  fileNumber: string[];
  filmNumber: string[];
  items: string[];
  core_type: string[];
  size: number[];
  isXBRL: boolean[];
  isInlineXBRL: boolean[];
  isXBRLNumeric: boolean[];
  primaryDocument: string[];
  primaryDocDescription: string[];
};
