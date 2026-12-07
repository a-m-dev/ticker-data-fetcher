import { Request, Response, NextFunction } from "express";
import FilingRepository from "../repositories/FilingsRepository";
import z from "zod";

const tickersSchema = z.object({
  tickers: z.string().transform((value) => value.split(",")),
});

export const GetFilingsSummaryForTicker = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const summaryParams = tickersSchema.safeParse(req.query);
  if (!summaryParams.success) {
    const errors = z.flattenError(summaryParams.error);

    return res.status(400).json({
      errors: errors.fieldErrors,
    });
  }

  const { tickers } = summaryParams.data;

  const summary = await FilingRepository.getSummaryForSetOfTickers(tickers);

  return res.status(200).json({
    summary,
  });
};
