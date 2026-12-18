import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const storageDirectory = process.env.ANGKOR_STORAGE_DIR
  ? path.resolve(process.env.ANGKOR_STORAGE_DIR)
  : path.join(path.dirname(fileURLToPath(import.meta.url)), 'storage');
const pendingWrites = new Map();

export async function readRecords(filename) {
  try {
    const content = await readFile(path.join(storageDirectory, filename), 'utf8');
    const records = JSON.parse(content);
    return Array.isArray(records) ? records : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function updateRecords(filename, update) {
  const previous = pendingWrites.get(filename) || Promise.resolve();
  const operation = previous.then(async () => {
    await mkdir(storageDirectory, { recursive: true });
    const records = await readRecords(filename);
    const result = update(records);
    const target = path.join(storageDirectory, filename);
    const temporary = `${target}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
    await rename(temporary, target);
    return result;
  });

  pendingWrites.set(filename, operation.catch(() => {}));
  return operation;
}

export const appendRecord = (filename, record) => updateRecords(filename, records => {
  records.push(record);
});

export const upsertRecord = (filename, record, key) => updateRecords(filename, records => {
  const index = records.findIndex(existing => existing[key] === record[key]);
  if (index < 0) records.push(record);
  else records[index] = { ...records[index], ...record };
});

export const updateRecord = (filename, key, value, update) => updateRecords(filename, records => {
  const record = records.find(item => item[key] === value);
  if (!record) return null;
  Object.assign(record, update);
  return record;
});
