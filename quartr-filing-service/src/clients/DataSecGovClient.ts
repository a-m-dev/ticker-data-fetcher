import z from "zod";
import { SEC_GOV_URL } from "../configs";
import { Ticker } from "../types";

const BASE_URL = SEC_GOV_URL;

const TickerSchema = z.object({
  cik_str: z.number(),
  ticker: z.string(),
  title: z.string(),
});

const TickersResponseSchema = z.record(z.string(), TickerSchema);

export const fetchTickers = async (): Promise<Record<string, Ticker>> => {
  const url = `${BASE_URL}/files/company_tickers.json`;

  let body: unknown;

  try {
    const res = await fetch(url);

    if (!res.ok) {
      const errorMsg = await res.text();
      throw new Error("Failed to fetch" + errorMsg);
    }

    body = await res.json();
  } catch (error) {
    throw new Error(`Failed to fetch data from ${url}`);
  }

  const parsedResult = TickersResponseSchema.safeParse(body);
  if (!parsedResult.success) {
    throw new Error("Tickers response schema failed");
  }

  return parsedResult.data;
};
