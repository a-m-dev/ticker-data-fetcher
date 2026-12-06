import express, { Application } from "express";
import cors from "cors";
import { HealthRouter } from "./routes/HealthRouter";
import { CompanyRouter } from "./routes/CompanyRouter";

const App = async (app: Application) => {
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  app.use("/health", HealthRouter);

  app.use("/companies", CompanyRouter);

  return app;
};

export default App;
