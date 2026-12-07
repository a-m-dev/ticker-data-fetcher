import z from "zod";
import DatabaseClient from "../clients/DatabaseClient";
import { TABLE_NAMES } from "../constants";
import { CompanyFilingsResponseSchema } from "../clients/DataSecGovClient";

const FilingRepositoryImpl = () => {
  const insertBatchOfFilings = async (
    tickerId: number,
    companyFilingsData: z.infer<typeof CompanyFilingsResponseSchema>,
  ) => {
    try {
      // TODO:
      // handle duplicates while syncing through schedule!

      const query = `
        INSERT INTO ${TABLE_NAMES.FILINGS} (
          ticker_id,
          accession_number,
          filing_date,
          report_date,
          acceptance_date_time,
          act,
          form,
          file_number,
          film_number,
          items,
          core_type,
          size,
          is_xbrl,
          is_inline_xbrl,
          is_xbrl_numeric,
          primary_document,
          primary_doc_description
        )
        SELECT * FROM unnest(
          $1::int[],
          $2::text[],
          $3::date[],
          $4::date[],
          $5::timestamptz[],
          $6::text[],
          $7::text[],
          $8::text[],
          $9::text[],
          $10::text[],
          $11::text[],
          $12::bigint[],
          $13::boolean[],
          $14::boolean[],
          $15::boolean[],
          $16::text[],
          $17::text[]
        )
        ON CONFLICT (accession_number) DO NOTHING
        RETURNING id;
      `;

      const recentData = companyFilingsData.filings.recent;

      const result = await DatabaseClient.query(query, [
        Array(recentData.accessionNumber.length).fill(tickerId),
        recentData.accessionNumber,
        recentData.filingDate.map((v) => v || null),
        recentData.reportDate.map((v) => v || null),
        recentData.acceptanceDateTime.map((v) => v || null),
        recentData.act,
        recentData.form,
        recentData.fileNumber,
        recentData.filmNumber,
        recentData.items,
        recentData.core_type,
        recentData.size,
        recentData.isXBRL,
        recentData.isInlineXBRL,
        recentData.isXBRLNumeric,
        recentData.primaryDocument,
        recentData.primaryDocDescription,
      ]);

      console.log(
        `[Tickers Repository]: Inserted batch of tickers into db, ${result.rowCount} items added!`,
      );
    } catch (error) {
      console.log(
        "[Tickers Repository]: Failed to store batch of tickers list!",
      );
      throw error;
    }
  };

  return {
    insertBatchOfFilings,
  };
};

const FilingRepository = FilingRepositoryImpl();
export default FilingRepository;
