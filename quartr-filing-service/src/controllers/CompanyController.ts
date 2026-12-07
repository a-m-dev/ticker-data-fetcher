import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import CompanyFilingsService from "../services/CompanyFilingsService";
import DataProcessingService from "../services/DataProcessingService";
import { FORM_TYPES } from "../constants";

const tickerSchema = z.object({
  ticker: z
    .string()
    .min(3)
    .max(6)
    .nonempty()
    .regex(/^[A-Za-z]/, "only string allowed in tickers"),
});

const paginationSchema = z.object({
  form_type: z.enum(FORM_TYPES).optional(),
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
  const { limit, page, form_type } = paginationParams.data;

  // 1. check if we have data -> return latest 10 records
  const filingData = await CompanyFilingsService.getCompanyFilingsByTicker(
    ticker,
    form_type ?? "",
    limit,
    page,
  );

  // TODO:
  // if company filings data is done processing,
  // and user asks for page 10000000+
  // check last page and return error

  if (filingData.length > 0) {
    return res.status(200).json({
      filingData,
    });
  }

  // 2. if not, trigger data processing flow for company!
  DataProcessingService.processCompanyFilingsData(ticker);

  return res.status(400).json({
    message: `fetching filings flow just triggered for ${ticker}, you can request data in a few secs again! (if FE sees this, it might show loading and trigger polling flow)`,
  });
};
