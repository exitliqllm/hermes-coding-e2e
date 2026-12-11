import { readFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const [column, ...extra] = process.argv.slice(2);
if (!column || extra.length) {
  console.error('Usage: node csv-count.js COLUMN < input.csv');
  process.exitCode = 1;
} else {
  try {
    const [header = [], ...rows] = parse(readFileSync(0, 'utf8'), {
      bom: true,
      skip_empty_lines: true,
    });
    const index = header.indexOf(column);
    if (index === -1) throw new Error(`Column not found: ${column}`);
    const counts = new Map();
    for (const row of rows) {
      const value = row[index];
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    console.log(JSON.stringify(Array.from(counts, ([value, count]) => ({ value, count }))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
