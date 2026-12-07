import express from "express";
import { SERVER_PORT } from "./configs";
import DatabaseClient from "./clients/DatabaseClient";
import RabbitMQClient from "./clients/RabbitMQClient";
import { ConsumeInitialFetchRequestMessages } from "./consumers/ConsumeInitialFetchRequestMessages";

const startServer = async () => {
  const app = express();

  // Database setup
  await DatabaseClient.connect();

  // RabbitMQ setup
  await RabbitMQClient.connect();

  // Start Consuming messages from initial fetch Requests
  await ConsumeInitialFetchRequestMessages();

  app.listen(SERVER_PORT, () => {
    console.log(`Server is running on port ${SERVER_PORT}...`);
  });
};

startServer();
