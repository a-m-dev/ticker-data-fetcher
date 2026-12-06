import express from "express";
import { SERVER_PORT } from "./configs";
import App from "./app";
import DatabaseClient from "./clients/DatabaseClient";

const startServer = async () => {
  const app = express();

  // Database setup
  await DatabaseClient.connect();

  // App Setup
  await App(app);

  app.listen(SERVER_PORT, () => {
    console.log(`Server is running on port ${SERVER_PORT}...`);
  });
};

startServer();
