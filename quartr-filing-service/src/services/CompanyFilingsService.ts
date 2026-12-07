import FilingRepository from "../repositories/FilingsRepository";
import { FilingWithUrl } from "../types";
import TickersService from "./TickersService";

const buildFilingUrl = (
  cik: number,
  accessionNumber: string,
  doc: string | null,
) => {
  const folder = accessionNumber?.replaceAll("-", "");
  const base = `https://www.sec.gov/Archives/edgar/data/${cik}/${folder}`;
  return doc ? `${base}/${doc}` : base;
};

const CompanyFilingsService = () => {
  const getCompanyFilingsByTicker = async (
    ticker: string,
    form_type: string,
    limit: number,
    page: number,
  ) => {
    const tickerData = await TickersService.getCompanyTickerData(ticker);

    const filingsData = await FilingRepository.getFilingsBasedOnTicker(
      ticker,
      form_type,
      limit,
      page,
    );

    return filingsData.map((f) => ({
      ...f,
      document_url: buildFilingUrl(
        tickerData.cik,
        f.accession_number,
        f.primary_document,
      ),
    }));
  };

  return {
    getCompanyFilingsByTicker,
  };
};

export default CompanyFilingsService();
