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
    CREATE TABLE data_processing_tbl (
      id SERIAL PRIMARY KEY,
      ticker_id INTEGER NOT NULL,
      processing_status VARCHAR(15) DEFAULT 'PROCESSING', -- processing, done, syncing

      CONSTRAINT fk_ticker
        FOREIGN KEY (ticker_id)
        REFERENCES tickers_tbl(id)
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
    DROP TABLE data_processing_tbl 
  `);
};
