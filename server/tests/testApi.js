/**
 * Comprehensive backend API & CSV upload verification suite.
 * Run with: npm run test:api
 *
 * Tests all mandatory CSV validation, duplicate handling, existing SKU skipping,
 * search, category filtering, pagination, stats, and CSV export endpoints.
 * NOTE: Runs against the configured backend URL (default http://localhost:5000).
 * Inserts uniquely prefixed test SKUs and cleans up only those test SKUs at the end
 * when DATABASE_URL is available.
 */
const path = require('path');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000';
const RUN_TAG = `TEST-${Date.now()}`;

const results = [];

const record = (name, passed, detail = '') => {
  results.push({ name, passed, detail });
  const prefix = passed ? 'PASS' : 'FAIL';
  console.log(`[${prefix}] ${name}${detail ? ` -> ${detail}` : ''}`);
};

const makeCsvFile = (content, filename = 'test.csv', mimeType = 'text/csv') => {
  const form = new FormData();
  const blob = new Blob([content], { type: mimeType });
  form.append('file', blob, filename);
  return form;
};

const uploadCsv = async (content, filename = 'test.csv', mimeType = 'text/csv') => {
  const form = makeCsvFile(content, filename, mimeType);
  const res = await fetch(`${BASE_URL}/api/products/upload`, {
    method: 'POST',
    body: form,
  });
  const body = await res.json();
  return { status: res.status, body };
};

const cleanupTestRecords = async () => {
  if (!process.env.DATABASE_URL) return;
  const ssl =
    process.env.DB_SSL === 'true'
      ? { rejectUnauthorized: false }
      : process.env.DB_SSL === 'false'
        ? false
        : !/localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL)
          ? { rejectUnauthorized: false }
          : false;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl });
  try {
    await pool.query('DELETE FROM products WHERE sku LIKE $1', [`${RUN_TAG}%`]);
  } finally {
    await pool.end();
  }
};

const run = async () => {
  console.log(`Running API tests against ${BASE_URL} (tag: ${RUN_TAG})\n`);

  // 1. Health check
  {
    const res = await fetch(`${BASE_URL}/api/health`);
    const body = await res.json();
    record(
      'GET /api/health returns 200 and connected DB',
      res.status === 200 && body.database?.connected === true,
      `status=${res.status}, connected=${body.database?.connected}`
    );
    if (!body.database?.connected) {
      console.error('\nAborting further DB tests because PostgreSQL is not connected.');
      process.exit(1);
    }
  }

  // 2. Empty file
  {
    const { status, body } = await uploadCsv('');
    record(
      'Empty CSV rejected with 400',
      status === 400 && body.success === false,
      `status=${status}, msg=${body.message}`
    );
  }

  // 3. Incorrect file type
  {
    const { status, body } = await uploadCsv('hello world', 'notes.txt', 'text/plain');
    record(
      'Non-CSV file type (.txt) rejected with 400',
      status === 400 && body.success === false,
      `status=${status}, msg=${body.message}`
    );
  }

  // 4. Missing required columns
  {
    const csv = `product_name,sku,category\nWidget,${RUN_TAG}-MC1,Tools\n`;
    const { status, body } = await uploadCsv(csv);
    record(
      'CSV with missing required columns rejected with 400',
      status === 400 && body.success === false,
      `status=${status}, msg=${body.message}`
    );
  }

  // 5. Malformed CSV (unclosed quote)
  {
    const csv = `product_name,sku,category,stock_qty\n"Broken Quote,${RUN_TAG}-MQ1,Tools,10\n`;
    const { status, body } = await uploadCsv(csv);
    record(
      'Malformed CSV (unclosed quote) rejected with 400',
      status === 400 && body.success === false,
      `status=${status}, msg=${body.message}`
    );
  }

  // 6. Malformed CSV (extra column) + invalid stock + blank product name
  {
    const csv = [
      'product_name,sku,category,stock_qty',
      ` ,${RUN_TAG}-INV1,Electronics,10`,
      `Bad Stock Neg,${RUN_TAG}-INV2,Electronics,-5`,
      `Bad Stock Text,${RUN_TAG}-INV3,Electronics,abc`,
      `Bad Stock Float,${RUN_TAG}-INV4,Electronics,4.5`,
      `Extra Col,${RUN_TAG}-INV5,Electronics,10,unexpected`,
    ].join('\n');
    const { status, body } = await uploadCsv(csv);
    const s = body.summary;
    record(
      'Invalid rows (blank name, negative/text/float stock, extra col) rejected accurately',
      status === 200 && s.totalRows === 5 && s.validRows === 0 && s.invalidRows === 5 && s.insertedCount === 0,
      `summary=${JSON.stringify({ totalRows: s?.totalRows, validRows: s?.validRows, invalidRows: s?.invalidRows, insertedCount: s?.insertedCount })}`
    );
  }

  // 7. Valid CSV + internal duplicate SKUs (case-insensitive) + whitespace trimming
  {
    const csv = [
      'product_name,sku,category,stock_qty',
      `  Wireless Mouse  , ${RUN_TAG}-A1 , ${RUN_TAG}-Electronics , 45 `,
      `Steel Bottle,${RUN_TAG}-A2,${RUN_TAG}-Kitchen,6`,
      `Duplicate Mouse,${RUN_TAG.toLowerCase()}-a1,${RUN_TAG}-Electronics,99`,
      `Out Of Stock Lamp,${RUN_TAG}-A3,${RUN_TAG}-Home,0`,
    ].join('\n');
    const { status, body } = await uploadCsv(csv);
    const s = body.summary;
    record(
      'Valid CSV inserts unique rows and removes case-insensitive duplicates',
      status === 200 &&
        s.totalRows === 4 &&
        s.validRows === 4 &&
        s.invalidRows === 0 &&
        s.duplicatesRemoved === 1 &&
        s.existingSkipped === 0 &&
        s.insertedCount === 3,
      `summary=${JSON.stringify({ totalRows: s?.totalRows, validRows: s?.validRows, duplicatesRemoved: s?.duplicatesRemoved, insertedCount: s?.insertedCount })}`
    );
  }

  // 8. Re-upload existing database SKUs (case-insensitive) + 1 new SKU
  {
    const csv = [
      'product_name,sku,category,stock_qty',
      `Wireless Mouse Updated Attempt,${RUN_TAG.toLowerCase()}-a1,${RUN_TAG}-Electronics,999`,
      `Steel Bottle Again,${RUN_TAG}-A2,${RUN_TAG}-Kitchen,60`,
      `New Mechanical Keyboard,${RUN_TAG}-A4,${RUN_TAG}-Electronics,25`,
    ].join('\n');
    const { status, body } = await uploadCsv(csv);
    const s = body.summary;
    record(
      'Existing DB SKUs skipped without overwriting; new SKU inserted',
      status === 200 && s.existingSkipped === 2 && s.insertedCount === 1,
      `summary=${JSON.stringify({ totalRows: s?.totalRows, existingSkipped: s?.existingSkipped, insertedCount: s?.insertedCount })}`
    );
  }

  // 9. Verify first valid occurrence kept (not overwritten) & search works
  {
    const res = await fetch(`${BASE_URL}/api/products?search=${encodeURIComponent(`${RUN_TAG.toLowerCase()}-a1`)}`);
    const body = await res.json();
    const item = body.data?.[0];
    record(
      'GET /api/products search (case-insensitive SKU) preserves original record',
      res.status === 200 && body.data?.length === 1 && item?.product_name === 'Wireless Mouse' && item?.stock_qty === 45,
      `found=${body.data?.length}, name=${item?.product_name}, stock=${item?.stock_qty}`
    );
  }

  // 10. Category filter + pagination
  {
    const res = await fetch(
      `${BASE_URL}/api/products?category=${encodeURIComponent(`${RUN_TAG}-Electronics`)}&page=1&limit=1`
    );
    const body = await res.json();
    record(
      'GET /api/products category filter and server-side pagination work',
      res.status === 200 && body.data?.length === 1 && body.pagination?.totalItems === 2 && body.pagination?.totalPages === 2,
      `returned=${body.data?.length}, pagination=${JSON.stringify(body.pagination)}`
    );
  }

  // 11. Categories endpoint
  {
    const res = await fetch(`${BASE_URL}/api/products/categories`);
    const body = await res.json();
    const hasTag = body.data?.includes(`${RUN_TAG}-Electronics`) && body.data?.includes(`${RUN_TAG}-Kitchen`);
    record(
      'GET /api/products/categories returns inserted DB categories',
      res.status === 200 && hasTag,
      `count=${body.data?.length}`
    );
  }

  // 12. Stats endpoint
  {
    const res = await fetch(`${BASE_URL}/api/products/stats`);
    const body = await res.json();
    const stats = body.data;
    record(
      'GET /api/products/stats returns valid database-driven statistics',
      res.status === 200 &&
        stats.totalProducts >= 4 &&
        stats.totalCategories >= 3 &&
        stats.totalStockQuantity >= 76 &&
        stats.lowStockProducts >= 2,
      `stats=${JSON.stringify(stats)}`
    );
  }

  // 13. Export CSV endpoint (filtered)
  {
    const res = await fetch(
      `${BASE_URL}/api/products/export?category=${encodeURIComponent(`${RUN_TAG}-Kitchen`)}`
    );
    const text = await res.text();
    const disposition = res.headers.get('content-disposition') || '';
    record(
      'GET /api/products/export returns filtered inventory-export.csv',
      res.status === 200 &&
        disposition.includes('inventory-export.csv') &&
        text.includes('Steel Bottle') &&
        !text.includes('Wireless Mouse'),
      `status=${res.status}, disposition=${disposition}`
    );
  }

  // 14. Clean up test rows
  await cleanupTestRecords();

  const failed = results.filter((r) => !r.passed);
  console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
};

run().catch(async (err) => {
  console.error('Test runner error:', err.message);
  await cleanupTestRecords().catch(() => {});
  process.exit(1);
});
