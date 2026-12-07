export const getFull10DigitCIK = (cik: number) => {
  return String(cik).padStart(10, "0");
};
