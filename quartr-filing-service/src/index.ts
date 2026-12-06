import express from "express";
import { SERVER_PORT } from "./configs";
import App from "./app";
import DatabaseClient from "./clients/DatabaseClient";
import TickerService from "./services/TickersService";
import RabbitMQClient from "./clients/RabbitMQClient";

const startServer = async () => {
  const app = express();

  // Database setup
  await DatabaseClient.connect();

  // RabbitMQ setup
  await RabbitMQClient.connect();

  // TODO:
  // should be offloaded to a worker that synces data list on a schedule
  // Sync tickers
  await TickerService.SyncTickersList();

  // App Setup
  await App(app);

  app.listen(SERVER_PORT, () => {
    console.log(`Server is running on port ${SERVER_PORT}...`);
  });
};

startServer();
