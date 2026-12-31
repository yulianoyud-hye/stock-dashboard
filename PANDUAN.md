# Panduan Setup Stock Dashboard

## A. Google Drive
1. Buat folder baru, misalnya `Stock Dashboard`.
2. Upload file report Excel ke folder tersebut. Jangan taruh file Excel lain di situ, karena dashboard membaca file yang **paling terakhir diubah**.
3. Buka folder, salin ID dari URL: `drive.google.com/drive/folders/<FOLDER_ID>`.

## B. Google Cloud
1. Buka https://console.cloud.google.com, klik pemilih project, **New Project** (`stock-dashboard`), lalu pilih project itu.
2. **APIs & Services > Library**, cari **Google Drive API**, klik **Enable**.
3. **IAM & Admin > Service Accounts > Create service account**, nama `dashboard-reader`, klik **Create and continue**, lewati pemberian role, **Done**.
4. Klik service account tersebut, tab **Keys > Add key > Create new key > JSON**. File JSON akan terunduh.
5. Salin email service account (`...iam.gserviceaccount.com`).
6. Di Drive, klik kanan folder > **Share**, masukkan email itu sebagai **Viewer**.

File JSON adalah kunci rahasia: jangan upload ke GitHub atau Drive, jangan kirim lewat chat.
Jika pembuatan key diblokir (kebijakan organisasi), minta admin Google Workspace.

## C. GitHub
1. Ekstrak `stock-dashboard.zip`.
2. Di https://github.com klik **New repository**, nama `stock-dashboard`, pilih **Private**, **Create**.
3. Klik **uploading an existing file**, drag **isi** folder (folder `api`, `lib`, `index.html`, `package.json`), lalu **Commit changes**.
4. Pastikan struktur di GitHub: `api/stock.js`, `lib/parse.js`, `index.html`, `package.json` di root.
   (`.gitignore` adalah file tersembunyi, boleh tidak ikut jika upload lewat web.)

## D. Vercel
1. Buka https://vercel.com, login dengan GitHub.
2. **Add New > Project**, **Import** repo `stock-dashboard`. Framework Preset: **Other**.
3. Buka **Environment Variables**, isi:
   - `GOOGLE_SERVICE_ACCOUNT_JSON` = seluruh isi file JSON (buka dengan Notepad, copy semua)
   - `DRIVE_FOLDER_ID` = ID folder dari langkah A3
   - `DASHBOARD_PASSWORD` = password buatan Anda (panjang dan unik)
4. Klik **Deploy**. Buka link `https://....vercel.app`, masukkan password.

Jika environment variable diubah setelah deploy, lakukan **Deployments > Redeploy**.

## E. Update data harian
- Upload report baru ke folder yang sama (nama boleh beda), atau edit / **Manage versions > Upload new version** pada file lama.
- Dashboard yang sedang terbuka menyegarkan data tiap 60 detik.
- Nama sheet harus tetap `ReportOnHand` dan nama kolom tidak berubah.

## Jika error
| Pesan | Solusi |
|---|---|
| Environment variable belum lengkap | Cek D3, lalu Redeploy |
| Tidak ada file Excel di folder | Cek Folder ID dan share ke email service account |
| Drive API has not been used / disabled | Ulangi B2, tunggu beberapa menit |
| Unexpected token / JSON | Isi JSON tidak tersalin utuh |
| Sheet "ReportOnHand" tidak ditemukan | File terbaru di folder salah atau nama sheet berubah |
