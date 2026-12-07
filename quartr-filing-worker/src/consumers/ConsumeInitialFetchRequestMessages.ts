import z from "zod";
import RabbitMQClient from "../clients/RabbitMQClient";
import { RABBITMQ_INITIAL_REQ_QUEUE } from "../configs";
import { RABBIT_MSG_TYPES } from "../constants";
import CompanyFilingsService from "../services/CompanyFilingsService";

const TickerPayloadSchema = z.object({
  id: z.number(),
  cik: z.number(),
  ticker: z.string(),
  title: z.string(),
});

const RabbitMessageSchema = z.object({
  type: z.string(),
  payload: z.object({
    tickerData: TickerPayloadSchema,
  }),
});

export const ConsumeInitialFetchRequestMessages = async () => {
  await RabbitMQClient.assertQueue(RABBITMQ_INITIAL_REQ_QUEUE);

  await RabbitMQClient.consumeMessage(
    RABBITMQ_INITIAL_REQ_QUEUE,
    async (message) => {
      try {
        const parsedMessage = RabbitMessageSchema.safeParse(
          JSON.parse(message),
        );

        if (!parsedMessage.success) {
          console.error(
            "[WORKER::InitialFetchReqQueue]: message is corrupted, dropping the message!",
          );
          return;
        }

        const { type, payload } = parsedMessage.data;

        if (type === RABBIT_MSG_TYPES.REQUEST_INITIAL_DATA_FETCH_FOR_TICKER) {
          const tickerData = payload.tickerData;

          await CompanyFilingsService.processCompanyFilingsByGivenTickerData(
            tickerData,
          );
        }
      } catch (error) {
        console.error(
          `[Worker::InitialFetchReqQueue]: Error consuming message from inital fetch request queue!`,
        );
        throw error;
      }
    },
  );
};
