import z from "zod";
import DataSecGovClient from "../clients/DataSecGovClient";
import RabbitMQClient from "../clients/RabbitMQClient";
import { RABBIT_FOLLOWUP_REQS_QUEUE } from "../configs";
import { RABBIT_MSG_TYPES } from "../constants";
import {
  FollowupDataFetchingPayloadSchema,
  TickerDataSchema,
} from "../consumers/ConsumeFollowupFetchRequestMessages";
import FilingRepository from "../repositories/CompanyFilingsRepository";
import { TickerMessagePayload } from "../types";
import { getFull10DigitCIK } from "../utils/getFull10DigitCIK";
import DataProcessingService from "./DataProcessingService";

const CompanyFilingsService = () => {
  const processCompanyFilingsByGivenTickerData = async (
    tickerData: TickerMessagePayload,
  ) => {
    // 1. get CIK 10 digit num
    const full10DigitCIK = getFull10DigitCIK(tickerData.cik);

    // 2. fetch company data
    const result = await DataSecGovClient.fetchCompanySubmissions(
      `CIK${full10DigitCIK}.json`,
    );

    // 3. store recent ~1000 records in database
    await FilingRepository.insertBatchOfFilings(
      tickerData.id,
      result.filings.recent,
    );

    // 4. if company has more data, publish n amount of messages to secondary queue
    await RabbitMQClient.assertQueue(RABBIT_FOLLOWUP_REQS_QUEUE);
    if (result.filings.files.length > 0) {
      await Promise.all(
        result.filings.files.map((filingAddress, i, arr) => {
          const payload = {
            filingAddress,
            tickerData,
            currentBatchIndex: i + 1,
            totalInSequence: arr.length,
          };

          RabbitMQClient.sendMessage(
            RABBIT_FOLLOWUP_REQS_QUEUE,
            JSON.stringify({
              type: RABBIT_MSG_TYPES.REQUEST_FOLLOWUP_BATCHES_OF_DATA_FOR_COMPANY_FILINGS,
              payload,
            }),
          );
        }),
      );
    }

    // 5. the RABBIT_FOLLOWUP_REQS_QUEUE queue might pick it up once there is nothing to process in primary queue!

    return;
  };

  const processFollowUpFilingBatchesForCompany = async (
    filingAddress: z.infer<typeof FollowupDataFetchingPayloadSchema>,
    tickerData: z.infer<typeof TickerDataSchema>,
    currentBatchIndex: number,
    totalInSequence: number,
  ) => {
    // 1. fetch follow up batch
    const result = await DataSecGovClient.fetchFollowupCompanySubmissionsBatch(
      filingAddress.name,
    );

    // 2. store it in filings table
    await FilingRepository.insertBatchOfFilings(tickerData.id, result);

    // 3. if last batch, mark processing as done in data processing table
    if (currentBatchIndex === totalInSequence) {
      // should mark data processing as done!
      console.log(`Marking data processing as done for ${tickerData.ticker}`);
      await DataProcessingService.updateCompanyDataFetchingStatusRecord(
        tickerData.id,
        "DONE",
      );
    }

    // 4. done ✅
  };

  return {
    processCompanyFilingsByGivenTickerData,
    processFollowUpFilingBatchesForCompany,
  };
};

export default CompanyFilingsService();
