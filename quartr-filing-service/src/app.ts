import express, { Application } from "express";
import cors from "cors";
import { HealthRouter } from "./routes/HealthRouter";
import { CompanyRouter } from "./routes/CompanyRouter";
import ErrorMiddleware from "./middlewares/ErrorMiddleware";
import { FilingsRouter } from "./routes/FilingsRouter";

const App = async (app: Application) => {
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  app.use("/health", HealthRouter);

  app.use("/companies", CompanyRouter);
  app.use("/filings", FilingsRouter);

  app.use(ErrorMiddleware);

  return app;
};

export default App;
