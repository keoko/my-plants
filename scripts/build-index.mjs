// Writes data/index.json with the ids of all plants in data/plants/*.md.
// The browser app can't list a folder, so it reads this index instead.
// Run after adding or removing a plant: npm run index
import { readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../data/plants/', import.meta.url);
const plants = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.slice(0, -3))
  .sort();

writeFileSync(new URL('../data/index.json', import.meta.url), JSON.stringify({ plants }, null, 2) + '\n');
console.log(`data/index.json: ${plants.length} plants`);
