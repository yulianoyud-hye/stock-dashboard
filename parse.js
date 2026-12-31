import * as XLSX from 'xlsx';

export function parse(buf) {
  const wb = XLSX.read(buf, { type: 'buffer' });
  const ws = wb.Sheets['ReportOnHand'];
  if (!ws) throw new Error('Sheet "ReportOnHand" tidak ditemukan');
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
  const h = rows.findIndex(r => r.includes('Brand') && r.includes('Sub Design'));
  if (h < 0) throw new Error('Baris header tidak ditemukan');
  const col = name => {
    const i = rows[h].indexOf(name);
    if (i < 0) throw new Error(`Kolom "${name}" tidak ditemukan`);
    return i;
  };
  const c = {
    brand: col('Brand'), type: col('Item Type'), design: col('Sub Design'),
    desc: col('Item Description'), size: col('Item Size'),
    onhand: col('Total Qty OnHand'), avail: col('Total Qty Available'), uom: col('UOM')
  };
  const map = new Map();
  for (const r of rows.slice(h + 1)) {
    if (!r[c.brand] || !r[c.desc]) continue;
    const item = {};
    for (const k of ['brand', 'type', 'design', 'desc', 'size', 'uom']) item[k] = String(r[c[k]]).trim();
    const key = Object.values(item).join('|');
    const x = map.get(key) || { ...item, onhand: 0, avail: 0 };
    x.onhand += Number(r[c.onhand]) || 0;
    x.avail += Number(r[c.avail]) || 0;
    map.set(key, x);
  }
  return [...map.values()];
}
