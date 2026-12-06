import FilingRepository from "../repositories/FilingsRepository";

const CompanyFilingsService = () => {
  const getCompanyFilingsByTicker = async (
    ticker: string,
    limit: number,
    page: number,
  ) => {
    const filingData = await FilingRepository.getFilingsBasedOnTicker(
      ticker,
      limit,
      page,
    );

    return filingData;
  };

  return {
    getCompanyFilingsByTicker,
  };
};

export default CompanyFilingsService();
