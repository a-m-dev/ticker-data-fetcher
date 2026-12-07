import z from "zod";
import RabbitMQClient from "../clients/RabbitMQClient";
import { RABBITMQ_INITIAL_REQ_QUEUE } from "../configs";
import { RABBIT_MSG_TYPES } from "../constants";
import CompanyFilingsService from "../services/CompanyFilingsService";

const rabbitMessageSchema = z.object({
  type: z.string(),
  payload: z.object({
    tickerData: z.any(),
  }),
});

const tickerPayloadSchema = z.object({
  id: z.number(),
  cik: z.number(),
  ticker: z.string(),
  title: z.string(),
});

export const ConsumeInitialFetchRequestMessages = async () => {
  await RabbitMQClient.assertQueue(RABBITMQ_INITIAL_REQ_QUEUE);

  await RabbitMQClient.consumeMessage(
    RABBITMQ_INITIAL_REQ_QUEUE,
    async (message) => {
      try {
        console.log({ message });

        const parsedMessage = rabbitMessageSchema.safeParse(
          JSON.parse(message),
        );

        if (!parsedMessage.success) {
          console.error(
            "[WORKER]: message is corrupted, dropping the message!",
          );
          return;
        }

        const { type, payload } = parsedMessage.data;

        if (type === RABBIT_MSG_TYPES.REQUEST_INITIAL_DATA_FETCH_FOR_TICKER) {
          const parsedPayload = tickerPayloadSchema.safeParse(
            payload.tickerData,
          );
          if (!parsedPayload.success) {
            console.error(
              "[WORKER]: ticker data is corrupted, dropping the message!",
            );
            return;
          }

          const tickerData = parsedPayload.data;

          await CompanyFilingsService.processCompanyFilingsByGivenTickerData(
            tickerData,
          );
        }
      } catch (error) {
        console.error(
          `[Worker]: Error consuming message from inital fetch request queue!`,
        );
        throw error;
      }
    },
  );
};
