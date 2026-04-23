# Tender Nazorat Deploy

Bu app bitta Node.js serverdan ishlaydi: frontend fayllarini tarqatadi va API beradi.

Saqlash rejimlari:

- Lokal rejim: JSON baza `DATA_DIR` ichida, fayllar `UPLOAD_DIR` ichida saqlanadi.
- Supabase rejim: `SUPABASE_URL` va `SUPABASE_SERVICE_ROLE_KEY` berilsa, baza Supabase table'da, yuklangan fayllar Supabase Storage bucket'da saqlanadi. Lokal disk faqat cache/fallback sifatida ishlaydi.

## Lokal ishga tushirish

```powershell
node server.cjs
```

Brauzer:

```text
http://127.0.0.1:5173
```

Demo loginlar:

```text
admin / admin123
azizbek / 12345
```

## Production muhit o'zgaruvchilari

```text
PORT=5173
HOST=0.0.0.0
DATA_DIR=/app/data
UPLOAD_DIR=/app/uploads
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_STATE_TABLE=tender_app_state
SUPABASE_STATE_ROW_ID=main
SUPABASE_STORAGE_BUCKET=tender-files
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

`DATA_DIR` va `UPLOAD_DIR` persistent disk yoki volume bo'lishi kerak. Aks holda server qayta ishga tushganda yangi ma'lumotlar yo'qolishi mumkin.

Supabase rejimda persistent disk majburiy emas, chunki asosiy ma'lumot Supabase'da saqlanadi.

## Bepul hosting uchun Supabase

1. Supabase'da yangi project oching.
2. `supabase-setup.sql` faylidagi SQL kodni Supabase SQL Editor ichida ishga tushiring.
3. Project Settings -> API bo'limidan quyidagilarni oling:
   - Project URL -> `SUPABASE_URL`
   - service_role secret key -> `SUPABASE_SERVICE_ROLE_KEY`
4. Hosting env sozlamalariga qo'ying:

```text
HOST=0.0.0.0
SUPABASE_URL=https://...supabase.co
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_STATE_TABLE=tender_app_state
SUPABASE_STORAGE_BUCKET=tender-files
```

Muhim: `SUPABASE_SERVICE_ROLE_KEY` faqat server environment ichida turishi kerak. Uni `app.js`, brauzer yoki ommaviy frontend fayllarga qo'ymang.

## Docker

Build:

```bash
docker build -t tender-nazorat .
```

Run:

```bash
docker run -p 5173:5173 \
  -v tender-data:/app/data \
  -v tender-uploads:/app/uploads \
  -e HOST=0.0.0.0 \
  tender-nazorat
```

Health check:

```text
/api/health
```

## Render Free

Bepul public URL bilan ishga tushirish uchun `render.yaml` tayyor. To'liq qadamlar:

```text
FREE_HOSTING_RENDER.md
```

Qisqa sozlama:

```text
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
HOST=0.0.0.0
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=...
```

## Telegram

Admin paneldagi `Telegram signal` blokidan bot token va chat ID kiriting. Saqlangandan keyin `Test` tugmasi orqali tekshiring.

## Muhim eslatma

Hozirgi versiya kichik jamoa va bitta server uchun mos. Katta real foydalanishda keyingi qadamlar:

- JSON bazani PostgreSQL/Supabase bazaga ko'chirish
- Sessionlarni server restartidan keyin ham saqlanadigan qilish
- HTTPS, domen va reverse proxy sozlash
- Admin parolini ishga tushirgandan keyin darhol almashtirish
