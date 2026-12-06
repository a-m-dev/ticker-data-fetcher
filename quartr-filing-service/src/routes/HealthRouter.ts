import express from "express";
import { SayHallo } from "../controllers/HealthController";

const router = express.Router();

router.get("/", SayHallo);

export { router as HealthRouter };
