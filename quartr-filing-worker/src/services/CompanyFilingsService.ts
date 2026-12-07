import { fetchCompanySubmissions } from "../clients/DataSecGovClient";
import RabbitMQClient from "../clients/RabbitMQClient";
import { RABBIT_FOLLOWUP_REQS_QUEUE } from "../configs";
import { RABBIT_MSG_TYPES } from "../constants";
import FilingRepository from "../repositories/CompanyFilingsRepository";
import { TickerMessagePayload } from "../types";

const CompanyFilingsService = () => {
  const processCompanyFilingsByGivenTickerData = async (
    tickerData: TickerMessagePayload,
  ) => {
    console.log(JSON.stringify(tickerData, undefined, 2));

    // 1. get CIN 10 digit num
    const full10DigitCIK = String(tickerData.cik).padStart(10, "0");

    console.log({ full10DigitCIK });

    // 2. fetch company data
    const result = await fetchCompanySubmissions(full10DigitCIK);

    console.log(result.filings.recent);

    // 3. store recent ~1000 records in database
    await FilingRepository.insertBatchOfFilings(tickerData.id, result);

    // 4. if company has more data, publish n amount of messages to secondary queue
    await RabbitMQClient.assertQueue(RABBIT_FOLLOWUP_REQS_QUEUE);
    if (result.filings.files.length > 0) {
      await Promise.all(
        result.filings.files.map((filingAddress, i, arr) => {
          const payload = {
            filingAddress,
            currentBatchIndex: i + 1,
            totalInBatch: arr.length,
          };

          console.log({ payload });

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

    // 5. the seconady queue might pick it up once there is nothing to process in primary queue!

    return;
  };

  return {
    processCompanyFilingsByGivenTickerData,
  };
};

export default CompanyFilingsService();
