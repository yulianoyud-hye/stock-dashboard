import { GoogleAuth } from 'google-auth-library';
import { parse } from '../lib/parse.js';

const API = 'https://www.googleapis.com/drive/v3/files';
const SHEET = 'application/vnd.google-apps.spreadsheet';
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { GOOGLE_SERVICE_ACCOUNT_JSON: key, DRIVE_FOLDER_ID: folder, DASHBOARD_PASSWORD: pass } = process.env;
  if (!key || !folder || !pass) return res.status(500).json({ error: 'Environment variable belum lengkap' });
  if (req.headers['x-password'] !== pass) return res.status(401).json({ error: 'Password salah' });
  try {
    const auth = new GoogleAuth({
      credentials: JSON.parse(key),
      scopes: ['https://www.googleapis.com/auth/drive.readonly']
    });
    const client = await auth.getClient();
    const list = await client.request({ url: API, params: {
      q: `'${folder}' in parents and trashed=false and (mimeType='${SHEET}' or mimeType='${XLSX_TYPE}' or mimeType='application/vnd.ms-excel')`,
      orderBy: 'modifiedTime desc', pageSize: 1, fields: 'files(id,name,mimeType,modifiedTime)',
      supportsAllDrives: true, includeItemsFromAllDrives: true
    } });
    const file = list.data.files[0];
    if (!file) throw new Error('Tidak ada file Excel di folder (cek share ke service account)');
    const isSheet = file.mimeType === SHEET;
    const dl = await client.request({
      url: `${API}/${file.id}${isSheet ? '/export' : ''}`,
      params: isSheet ? { mimeType: XLSX_TYPE } : { alt: 'media', supportsAllDrives: true },
      responseType: 'arraybuffer'
    });
    res.status(200).json({ file: file.name, modified: file.modifiedTime, items: parse(Buffer.from(dl.data)) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}
