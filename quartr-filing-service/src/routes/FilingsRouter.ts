import express from "express";
import { GetFilingsSummaryForTicker } from "../controllers/FilingsController";

const router = express.Router();

router.get("/summary", GetFilingsSummaryForTicker);

export { router as FilingsRouter };
