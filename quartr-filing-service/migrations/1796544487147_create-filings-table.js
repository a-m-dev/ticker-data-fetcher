/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.sql(`
    CREATE TABLE filings (
      id SERIAL PRIMARY KEY,
      ticker_id INTEGER NOT NULL,
      accession_number VARCHAR(25) UNIQUE,
      filing_date DATE DEFAULT NULL,
      report_date DATE DEFAULT NULL,
      acceptance_date_time TIMESTAMPTZ,
      act VARCHAR(50),
      form VARCHAR(25),
      file_number VARCHAR(25),
      film_number VARCHAR(25),
      items VARCHAR(50),
      core_type VARCHAR(25) DEFAULT NULL,
      size BIGINT NOT NULL CHECK (size >= 0),
      is_xbrl BOOLEAN DEFAULT NULL,
      is_inline_xbrl BOOLEAN DEFAULT NULL,
      is_xbrl_numeric BOOLEAN DEFAULT NULL,
      primary_document VARCHAR(100),
      primary_doc_description VARCHAR(200),

      CONSTRAINT fk_ticker
        FOREIGN KEY (ticker_id)
        REFERENCES tickers(id)
        ON DELETE SET NULL
    );
    `);
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.sql(`
    DROP TABLE filings;
  `);
};
