const { Readable } = require('stream');
const csvParser = require('csv-parser');
const AppError = require('./AppError');

const stripBom = (text) => text.replace(/^\uFEFF/, '');

const normalizeHeader = (header) =>
  String(header || '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase();

/**
 * Checks whether a buffer looks like plain UTF-8 text rather than a binary file
 * renamed to .csv.
 */
const assertTextBuffer = (buffer) => {
  if (!buffer || buffer.length === 0) {
    throw new AppError('The uploaded CSV file is empty.', 400);
  }
  const sampleLength = Math.min(buffer.length, 4096);
  for (let i = 0; i < sampleLength; i += 1) {
    if (buffer[i] === 0) {
      throw new AppError('The uploaded file appears to be binary or corrupted, not a valid CSV.', 400);
    }
  }
};

/**
 * Performs a lightweight structural check for unclosed quotes in the CSV content.
 */
const assertBalancedQuotes = (text) => {
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '"') {
      if (inQuotes && text[i + 1] === '"') {
        i += 1; // Escaped double quote
      } else {
        inQuotes = !inQuotes;
      }
    }
  }
  if (inQuotes) {
    throw new AppError('Malformed CSV file: unclosed quotation mark detected.', 400);
  }
};

/**
 * Parses a CSV buffer into normalized header names and row objects.
 * Preserves row numbers (starting at 1 for the first data row).
 */
const parseCsvBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    try {
      assertTextBuffer(buffer);
      const rawText = stripBom(buffer.toString('utf8'));
      if (!rawText.trim()) {
        return reject(new AppError('The uploaded CSV file is empty.', 400));
      }
      assertBalancedQuotes(rawText);

      let headers = [];
      let duplicateHeaders = [];
      const rows = [];
      let rowNumber = 0;

      const stream = Readable.from([rawText]);
      const parser = csvParser({
        mapHeaders: ({ header }) => normalizeHeader(header),
        mapValues: ({ value }) => (typeof value === 'string' ? value.trim() : ''),
        skipLines: 0,
        strict: false,
      });

      parser.on('headers', (parsedHeaders) => {
        const seen = new Set();
        const dupes = [];
        for (const h of parsedHeaders) {
          if (h && seen.has(h)) {
            dupes.push(h);
          }
          seen.add(h);
        }
        headers = parsedHeaders.filter(Boolean);
        duplicateHeaders = dupes;
      });

      parser.on('data', (row) => {
        rowNumber += 1;
        // Skip completely blank lines
        const hasAnyValue = Object.values(row).some(
          (val) => val !== undefined && val !== null && String(val).trim() !== ''
        );
        if (!hasAnyValue) {
          return;
        }
        const extraColumns = row._1 !== undefined || Object.keys(row).some((k) => /^_\d+$/.test(k));
        rows.push({
          rowNumber,
          data: row,
          hasExtraColumns: extraColumns,
        });
      });

      parser.on('error', () => {
        reject(new AppError('Unable to parse the CSV file. Please verify its formatting.', 400));
      });

      parser.on('end', () => {
        if (headers.length === 0) {
          return reject(new AppError('The uploaded CSV file does not contain a valid header row.', 400));
        }
        if (duplicateHeaders.length > 0) {
          return reject(
            new AppError(
              `Duplicate CSV column headers found: ${duplicateHeaders.join(', ')}.`,
              400
            )
          );
        }
        resolve({ headers, rows });
      });

      stream.on('error', () => {
        reject(new AppError('Failed to read the uploaded CSV file.', 400));
      });

      stream.pipe(parser);
    } catch (err) {
      reject(err);
    }
  });

module.exports = {
  parseCsvBuffer,
  normalizeHeader,
};
