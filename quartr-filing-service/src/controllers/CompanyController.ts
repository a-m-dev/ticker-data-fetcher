import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import FilingRepository from "../repositories/FilingsRepository";
import DataProcessingRepository from "../repositories/DataProcessingRepository";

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
  const pathParams = tickerSchema.safeParse(req.params);
  if (!pathParams.success) {
    const errors = z.flattenError(pathParams.error);

    return res.status(400).json({
      errors: errors.fieldErrors,
    });
  }

  const paginationParams = paginationSchema.safeParse(req.query);
  if (!paginationParams.success) {
    const errors = z.flattenError(paginationParams.error);

    return res.status(400).json({
      errors: errors.fieldErrors,
    });
  }

  const { ticker } = pathParams.data;
  const { limit, page } = paginationParams.data;

  // TODO:
  // move this into service layer!

  // 1. check if we have data -> return latest 10 records
  const filingData = await FilingRepository.getFilingsBasedOnTicker(
    ticker,
    limit,
    page,
  );

  if (filingData.length > 0) {
    return res.status(200).json({
      filingData,
    });
  }

  // 2. if not mark the company as processing in `data_processing_tbl`
  // TODO:
  // find ticker id first

  // TODO:
  // should respect logical/domain boundaries
  // better alternative: have a service level function that handles this
  const storeCompanyAsProcessing =
    await DataProcessingRepository.insertProcessingCompanyDataRecord(
      ticker, // <-- this needs ticker id
      "PROCESSING",
    );

  console.log({ storeCompanyAsProcessing });

  // 3. publish message to rabbit

  // 4. return processing data atm to the client
  return res.status(400).json({
    status: "PROCESSING",
    message: `Processing filings for ticker ${ticker} atm!, you can request data in a sec again!`,
  });
};
