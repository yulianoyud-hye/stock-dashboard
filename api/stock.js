import { GoogleAuth } from 'google-auth-library';
import { parse } from '../lib/parse.js';

const API = 'https://www.googleapis.com/drive/v3/files';
const SHEET = 'application/vnd.google-apps.spreadsheet';
const FOLDER = 'application/vnd.google-apps.folder';
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const FIELDS = 'id,name,mimeType,modifiedTime';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { GOOGLE_SERVICE_ACCOUNT_JSON: key, DRIVE_FOLDER_ID: target, DASHBOARD_PASSWORD: pass } = process.env;
  if (!key || !target || !pass) return res.status(500).json({ error: 'Environment variable belum lengkap' });
  if (req.headers['x-password'] !== pass) return res.status(401).json({ error: 'Password salah' });
  let email = '';
  try {
    const credentials = JSON.parse(key);
    email = credentials.client_email;
    const auth = new GoogleAuth({ credentials, scopes: ['https://www.googleapis.com/auth/drive.readonly'] });
    const client = await auth.getClient();
    const id = (target.match(/[-\w]{20,}/) || [target.trim()])[0];

    let file = (await client.request({ url: `${API}/${id}`,
      params: { fields: FIELDS, supportsAllDrives: true } })).data;

    if (file.mimeType === FOLDER) {
      const { files } = (await client.request({ url: API, params: {
        q: `'${id}' in parents and trashed=false`, orderBy: 'modifiedTime desc', pageSize: 100,
        fields: `files(${FIELDS})`, supportsAllDrives: true, includeItemsFromAllDrives: true
      } })).data;
      file = files.find(f => f.mimeType === SHEET || /\.xlsx?$/i.test(f.name));
      if (!file) throw new Error(`Folder terbaca, tapi tidak ada spreadsheet. Isi: ${files.map(f => f.name).join(', ') || '(kosong)'}`);
    }

    const isSheet = file.mimeType === SHEET;
    const dl = await client.request({
      url: `${API}/${file.id}${isSheet ? '/export' : ''}`,
      params: isSheet ? { mimeType: XLSX_TYPE } : { alt: 'media', supportsAllDrives: true },
      responseType: 'arraybuffer'
    });
    res.status(200).json({ file: file.name, modified: file.modifiedTime, items: parse(Buffer.from(dl.data)) });
  } catch (e) {
    console.error(e);
    const notFound = e.response?.status === 404;
    res.status(500).json({ error: notFound ? `ID tidak ditemukan. Share folder/spreadsheet ke ${email}` : e.message });
  }
}
