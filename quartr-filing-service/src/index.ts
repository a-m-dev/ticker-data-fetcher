import express from "express";
import { SERVER_PORT } from "./configs";
import App from "./app";

const startServer = async () => {
  const app = express();

  // App Setup
  await App(app);

  console.log(process.env.SERVER_PORT);

  app.listen(SERVER_PORT, () => {
    console.log(`Server is running on port ${SERVER_PORT}...`);
  });
};

startServer();
