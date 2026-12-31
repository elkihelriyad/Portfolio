// All records are fictional. CSV is an intentionally simple, unquoted fixture format.
export const samples = [
  ['CSV', '101, Safi ,Python'],
  ['API', '{"id":102,"city":"rabat","skill":"sql"}'],
  ['SQL', { id: 103, city: 'SAFI', skill: 'SQL' }],
  ['API', '{"id":104,"city":"","skill":"Python"}'],
  ['CSV', '102,Rabat,SQL'],
  ['SQL', { id: 105, city: 'Rabat', skill: 'python' }],
  ['CSV', '106,safi,SQL']
];

export function parse([format, payload]) {
  if (format === 'API') return JSON.parse(payload);
  if (format === 'SQL') return { ...payload };
  const [id, city, skill] = payload.split(',');
  return { id, city, skill };
}

export function normalize(row) {
  const clean = value => typeof value === 'string' ? value.trim().toLowerCase() : '';
  const city = clean(row.city);
  const skill = clean(row.skill);
  if (!Number.isSafeInteger(Number(row.id)) || Number(row.id) < 1) return 'Invalid ID';
  if (!city) return 'Missing city';
  if (!skill) return 'Missing skill';
  return { id: Number(row.id), city: city[0].toUpperCase() + city.slice(1), skill: skill.toUpperCase() };
}

export function run(records = samples) {
  const rows = new Map();
  const counts = new Map();
  const trace = records.map(source => {
    let raw;
    try { raw = parse(source); }
    catch { return { source, error: 'Unreadable record' }; }
    const row = normalize(raw ?? {});
    if (typeof row === 'string') return { source, raw, error: row };
    if (rows.has(row.id)) return { source, raw, error: 'Duplicate ID' };
    rows.set(row.id, row);
    counts.set(row.city, (counts.get(row.city) ?? 0) + 1);
    return { source, raw, row };
  });
  return { trace, rows: [...rows.values()], counts: [...counts] };
}

export const batch = run();
export const stages = [
  ['Sources', 'Seven synthetic job listings arrive as CSV lines, API responses and SQL rows.'],
  ['Ingestion', 'Parse each source into the same three fields. Spacing, types and capitalisation still vary.'],
  ['Transformation', 'Trim fields, cast IDs to integers and standardize case. Reject blank fields and keep the first valid record for each ID.'],
  ['Storage', 'Keep accepted rows in memory, keyed by listing ID. Nothing leaves your browser.'],
  ['Serving', 'Group the stored listings by city and count each group.']
];

export function inspect(index, data = batch) {
  switch (index) {
    case 0: return [['Source', 'Record'], ...data.trace.map(({source:[kind,value]}) =>
      [kind, typeof value === 'string' ? value : JSON.stringify(value)])];
    case 1: return [['ID', 'City', 'Skill'], ...data.trace.map(({raw}) =>
      [raw?.id, raw?.city, raw?.skill].map(x => JSON.stringify(x) ?? '—'))];
    case 2: return [['ID', 'Result'], ...data.trace.map(({raw,row,error}) =>
      [raw?.id ?? '—', error ? 'Rejected / ' + error : row.city + ' / ' + row.skill])];
    case 3: return [['ID', 'City', 'Skill'], ...data.rows.map(row => [row.id,row.city,row.skill])];
    case 4: return [['City', 'Listings'], ...data.counts];
    default: throw new RangeError('Unknown stage');
  }
}
