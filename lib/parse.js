import * as XLSX from 'xlsx';

export function parse(buf) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const ws = wb.Sheets['ReportOnHand'];
  if (!ws) throw new Error('Sheet "ReportOnHand" tidak ditemukan');
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
  const h = rows.findIndex(r => r.includes('Brand') && r.includes('Sub Design'));
  if (h < 0) throw new Error('Baris header tidak ditemukan');
  const names = { brand: 'Brand', type: 'Item Type', channel: 'Channel', status: 'Status', design: 'Sub Design',
    desc: 'Item Description', size: 'Item Size', uom: 'UOM', onhand: 'Total Qty OnHand', avail: 'Total Qty Available' };
  const c = {};
  for (const [k, n] of Object.entries(names)) {
    c[k] = rows[h].indexOf(n);
    if (c[k] < 0) throw new Error(`Kolom "${n}" tidak ditemukan`);
  }
  const map = new Map();
  for (const r of rows.slice(h + 1)) {
    if (!r[c.brand] || !r[c.desc]) continue;
    const item = {};
    for (const k of ['brand', 'type', 'channel', 'status', 'design', 'desc', 'size', 'uom']) item[k] = String(r[c[k]]).trim();
    const key = Object.values(item).join('|');
    const x = map.get(key) || { ...item, onhand: 0, avail: 0 };
    x.onhand += Number(r[c.onhand]) || 0;
    x.avail += Number(r[c.avail]) || 0;
    map.set(key, x);
  }
  return [...map.values()];
}
