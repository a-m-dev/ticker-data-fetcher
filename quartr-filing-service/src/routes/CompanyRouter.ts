import express from "express";
import { GetFilingByTicker } from "../controllers/CompanyController";

const router = express.Router();

router.get("/:ticker/filings", GetFilingByTicker);

export { router as CompanyRouter };
