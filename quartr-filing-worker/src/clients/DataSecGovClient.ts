import z from "zod";
import { DATA_SEC_GOV_URL } from "../configs";

const BASE_URL = DATA_SEC_GOV_URL;

const BooleanFromNumber = z
  .union([z.literal(0), z.literal(1)])
  .nullable()
  .transform((v) => (v === null ? null : v === 1));

export const FilingsSchema = z.object({
  accessionNumber: z.array(z.string()),
  filingDate: z.array(z.string()),
  reportDate: z.array(z.string()),
  acceptanceDateTime: z.array(z.string()),
  act: z.array(z.string()),
  form: z.array(z.string()),
  fileNumber: z.array(z.string()),
  filmNumber: z.array(z.string()),
  items: z.array(z.string()),
  core_type: z.array(z.string().nullable()),
  size: z.array(z.number()),
  isXBRL: z.array(BooleanFromNumber),
  isInlineXBRL: z.array(BooleanFromNumber),
  isXBRLNumeric: z.array(BooleanFromNumber),
  primaryDocument: z.array(z.string()),
  primaryDocDescription: z.array(z.string()),
});

const FilingFileSchema = z.object({
  name: z.string(),
  filingCount: z.number(),
  filingFrom: z.string(),
  filingTo: z.string(),
});

export const CompanyFilingsResponseSchema = z
  .object({
    filings: z.object({
      recent: FilingsSchema,
      files: z.array(FilingFileSchema),
    }),
  })
  .loose();

const DataSecGovClientImpl = () => {
  const fetchCompanySubmissions = async (
    cik: string,
  ): Promise<z.infer<typeof CompanyFilingsResponseSchema>> => {
    const url = `${BASE_URL}/submissions/${cik}`;

    try {
      const res = await fetch(url);

      if (!res.ok) {
        const errorMsg = await res.text();
        throw new Error("Failed to fetch" + errorMsg);
      }

      const data = await res.json();

      const parsedResult = CompanyFilingsResponseSchema.safeParse(data);
      if (!parsedResult.success) {
        console.error(z.prettifyError(parsedResult.error));
        throw new Error("parsing filings response schema failed");
      }

      return parsedResult.data;
    } catch (error) {
      console.log({ error });
      throw new Error(`Failed to fetch data from ${url}`);
    }
  };

  const fetchFollowupCompanySubmissionsBatch = async (
    filingName: string,
  ): Promise<z.infer<typeof FilingsSchema>> => {
    const url = `${BASE_URL}/submissions/${filingName}`;

    console.log({ url });

    try {
      const res = await fetch(url);
      if (!res.ok) {
        const errorMsg = await res.text();
        throw new Error("Failed to fetch" + errorMsg);
      }

      const data = await res.json();

      const parsedResult = FilingsSchema.safeParse(data);
      if (!parsedResult.success) {
        console.error(z.prettifyError(parsedResult.error));
        throw new Error("parsing filings response schema failed");
      }

      return parsedResult.data;
    } catch (error) {
      console.log({ error });
      throw new Error(`Failed to fetch data from ${url}`);
    }
  };

  return {
    fetchCompanySubmissions,
    fetchFollowupCompanySubmissionsBatch,
  };
};

const DataSecGovClient = DataSecGovClientImpl();

export default DataSecGovClient;
