import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import DataProcessingRepository from "../repositories/DataProcessingRepository";
import CompanyFilingsService from "../services/CompanyFilingsService";
import TickersService from "../services/TickersService";
import DataProcessingService from "../services/DataProcessingService";

const tickerSchema = z.object({
  ticker: z
    .string()
    .min(3)
    .max(6)
    .nonempty()
    .regex(/^[A-Za-z]/, "only string allowed in tickers"),
});

const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).default(10),
  page: z.coerce.number().int().min(1).default(1),
});

export const GetFilingByTicker = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // validate ticker
  const pathParams = tickerSchema.safeParse(req.params);
  if (!pathParams.success) {
    const errors = z.flattenError(pathParams.error);

    return res.status(400).json({
      errors: errors.fieldErrors,
    });
  }

  // validate params
  const paginationParams = paginationSchema.safeParse(req.query);
  if (!paginationParams.success) {
    const errors = z.flattenError(paginationParams.error);

    return res.status(400).json({
      errors: errors.fieldErrors,
    });
  }

  const { ticker } = pathParams.data;
  const { limit, page } = paginationParams.data;

  // 1. check if we have data -> return latest 10 records
  const filingData = await CompanyFilingsService.getCompanyFilingsByTicker(
    ticker,
    limit,
    page,
  );

  if (filingData.length > 0) {
    return res.status(200).json({
      filingData,
    });
  }

  // 2. if not, trigger data processing flow for company!
  DataProcessingService.processCompanyFilingsData(ticker);

  return res.status(400).json({
    status: "PROCESSING",
    message: `Just Triggered the flow of processing company filings for ticker ${ticker}!, you can request data in a few secs again!`,
  });
};
