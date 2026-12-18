import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const storageDirectory = process.env.ANGKOR_STORAGE_DIR
  ? path.resolve(process.env.ANGKOR_STORAGE_DIR)
  : path.join(path.dirname(fileURLToPath(import.meta.url)), 'storage');
const pendingWrites = new Map();
let supabaseClient;

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url && !key && process.env.NODE_ENV !== 'production') return null;
  if (!url || !key) {
    throw new Error('Atur SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY untuk storage database.');
  }
  if (!supabaseClient) {
    supabaseClient = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
  }
  return supabaseClient;
}

function recordType(filename) {
  return filename.replace(/\.json$/i, '');
}

function getRecordId(record) {
  const id = record.code ?? record.id;
  if (id === undefined || id === null) throw new Error('Record Supabase harus memiliki id atau code.');
  return String(id);
}

async function readLocalRecords(filename) {
  try {
    const content = await readFile(path.join(storageDirectory, filename), 'utf8');
    const records = JSON.parse(content);
    return Array.isArray(records) ? records : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

export async function readRecords(filename) {
  const supabase = getSupabase();
  if (!supabase) return readLocalRecords(filename);

  const { data, error } = await supabase
    .from('angkor_records')
    .select('data')
    .eq('record_type', recordType(filename))
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data.map(row => row.data);
}

async function updateLocalRecords(filename, update) {
  const previous = pendingWrites.get(filename) || Promise.resolve();
  const operation = previous.then(async () => {
    await mkdir(storageDirectory, { recursive: true });
    const records = await readLocalRecords(filename);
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

export async function appendRecord(filename, record) {
  const supabase = getSupabase();
  if (!supabase) return updateLocalRecords(filename, records => { records.push(record); });

  const { error } = await supabase.from('angkor_records').insert({
    record_type: recordType(filename),
    record_id: getRecordId(record),
    data: record
  });
  if (error) throw error;
}

export async function upsertRecord(filename, record, key) {
  const supabase = getSupabase();
  if (!supabase) {
    return updateLocalRecords(filename, records => {
      const index = records.findIndex(existing => existing[key] === record[key]);
      if (index < 0) records.push(record);
      else records[index] = { ...records[index], ...record };
    });
  }

  const { data: existing, error: readError } = await supabase
    .from('angkor_records')
    .select('data')
    .eq('record_type', recordType(filename))
    .eq('record_id', String(record[key]))
    .maybeSingle();
  if (readError) throw readError;

  const { error } = await supabase.from('angkor_records').upsert({
    record_type: recordType(filename),
    record_id: String(record[key]),
    data: { ...(existing?.data || {}), ...record }
  }, { onConflict: 'record_type,record_id' });
  if (error) throw error;
}

export async function updateRecord(filename, key, value, update) {
  const supabase = getSupabase();
  if (!supabase) {
    return updateLocalRecords(filename, records => {
      const record = records.find(item => item[key] === value);
      if (!record) return null;
      Object.assign(record, update);
      return record;
    });
  }

  const { data, error: readError } = await supabase
    .from('angkor_records')
    .select('data')
    .eq('record_type', recordType(filename))
    .eq('record_id', String(value))
    .maybeSingle();
  if (readError) throw readError;
  if (!data) return null;

  const updated = { ...data.data, ...update };
  const { error } = await supabase.from('angkor_records').update({ data: updated })
    .eq('record_type', recordType(filename))
    .eq('record_id', String(value));
  if (error) throw error;
  return updated;
}
