import express, { Application } from "express";
import cors from "cors";
import { HealthRouter } from "./routes/HealthRouter";

const App = async (app: Application) => {
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  app.use("/health", HealthRouter);

  return app;
};

export default App;
