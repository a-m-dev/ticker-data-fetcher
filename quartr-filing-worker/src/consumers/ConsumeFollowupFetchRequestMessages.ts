import z from "zod";
import RabbitMQClient from "../clients/RabbitMQClient";
import { RABBIT_FOLLOWUP_REQS_QUEUE } from "../configs";
import { RABBIT_MSG_TYPES } from "../constants";
import CompanyFilingsService from "../services/CompanyFilingsService";

export const FollowupDataFetchingPayloadSchema = z.object({
  name: z.string(),
  filingCount: z.number(),
  filingFrom: z.string(),
  filingTo: z.string(),
});

export const TickerDataSchema = z.object({
  id: z.number(),
  cik: z.number(),
  ticker: z.string(),
  title: z.string(),
});

const RabbitMessageSchema = z.object({
  type: z.string(),
  payload: z.object({
    filingAddress: FollowupDataFetchingPayloadSchema,
    tickerData: TickerDataSchema,
    currentBatchIndex: z.number(),
    totalInSequence: z.number(),
  }),
});

export const ConsumeFollowupFetchRequestMessages = async () => {
  await RabbitMQClient.assertQueue(RABBIT_FOLLOWUP_REQS_QUEUE);

  await RabbitMQClient.consumeMessage(
    RABBIT_FOLLOWUP_REQS_QUEUE,
    async (message) => {
      try {
        const parsedMessage = RabbitMessageSchema.safeParse(
          JSON.parse(message),
        );

        if (!parsedMessage.success) {
          console.error(z.prettifyError(parsedMessage.error));
          console.error(
            "[WORKER::FollowupFetchReqQueue]: message is corrupted, dropping the message!",
          );
          return;
        }

        const { type, payload } = parsedMessage.data;

        console.log(JSON.stringify(parsedMessage.data, undefined, 2));

        if (
          type ===
          RABBIT_MSG_TYPES.REQUEST_FOLLOWUP_BATCHES_OF_DATA_FOR_COMPANY_FILINGS
        ) {
          await CompanyFilingsService.processFollowUpFilingBatchesForCompany(
            payload.filingAddress,
            payload.tickerData,
            payload.currentBatchIndex,
            payload.totalInSequence,
          );
        }
      } catch (error) {
        console.error(
          `[Worker::FollowupFetchReqQueue]: Error consuming message from follow up fetch request queue!`,
        );
        throw error;
      }
    },
  );
};
