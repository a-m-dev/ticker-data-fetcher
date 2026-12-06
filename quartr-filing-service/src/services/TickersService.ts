import { fetchTickers } from "../clients/DataSecGovClient";
import TickersRepository from "../repositories/TickersReponsitory";

const TickerService = () => {
  const CountStoredTickers = async () => {
    return TickersRepository.getCurrentTickersCount();
  };

  const SyncTickersList = async () => {
    const storedTickers = await CountStoredTickers();

    if (storedTickers === 0) {
      // 1. trigger client to get tickers list
      const tickers = await fetchTickers();

      // 2. store it in database in tickers table
      await TickersRepository.insertBatchOfTickers(tickers);
    } else {
      // do nothing!
      console.log(
        "[SyncTickerList]: ignoring the syncing process since it's already synced!",
      );
    }
  };

  const getCompanyTickerData = async (ticker: string) => {
    return TickersRepository.getCompanyTickerData(ticker);
  };

  return {
    CountStoredTickers,
    SyncTickersList,
    getCompanyTickerData,
  };
};

export default TickerService();
