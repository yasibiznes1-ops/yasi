# Bepul joylashtirish: Render Free + Supabase Free

Bu yo'l 10 tagacha foydalanuvchi bo'lgan kichik jamoa uchun mos. Sayt Render Free'da ishlaydi, baza va yuklangan Word/Excel/PDF fayllar Supabase Free'da saqlanadi.

## 1. Supabase project ochish

1. `https://supabase.com` saytiga kiring.
2. New project yarating.
3. Project ochilgach, chap menyudan SQL Editor'ga kiring.
4. Bu loyihadagi `supabase-setup.sql` faylini oching va ichidagi SQL kodni Supabase SQL Editor'da ishga tushiring.

SQL bajarilgandan keyin Supabase'da quyidagilar yaratiladi:

- `tender_app_state` table
- `tender-files` private storage bucket

## 2. Supabase kalitlarini olish

Supabase project ichida Project Settings -> API bo'limidan quyidagilarni oling:

- Project URL
- `service_role` secret key

Muhim: `service_role` key maxfiy. Uni Telegram, frontend, `app.js`, GitHub public repo yoki brauzerga qo'ymang. Faqat Render Environment Variables ichiga kiriting.

## 3. Kodni GitHub'ga chiqarish

1. GitHub'da yangi repository yarating.
2. Ushbu loyiha fayllarini repository'ga yuklang.
3. Quyidagi papka/fayllarni yuklamang:
   - `data/`
   - `uploads/`
   - `.env`
   - `.server-port`
   - `server.out.log`
   - `server.err.log`
   - `screenshot-*.png`

`.gitignore` bu fayllarni allaqachon chetlatadi.

## 4. Render'da sayt ochish

1. `https://render.com` saytiga kiring.
2. New -> Blueprint yoki New -> Web Service tanlang.
3. GitHub repository'ni ulang.
4. Agar `render.yaml` tanilsa, sozlamalar avtomatik olinadi.
5. Manual sozlash kerak bo'lsa:

```text
Runtime: Node
Plan: Free
Build Command: npm install
Start Command: npm start
Health Check Path: /api/health
```

Environment Variables:

```text
HOST=0.0.0.0
SUPABASE_URL=Supabase Project URL
SUPABASE_SERVICE_ROLE_KEY=Supabase service_role secret key
SUPABASE_STATE_TABLE=tender_app_state
SUPABASE_STATE_ROW_ID=main
SUPABASE_STORAGE_BUCKET=tender-files
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

`PORT` ni qo'ymang. Render uni o'zi beradi, server avtomatik o'qiydi.

## 5. Ishga tushgandan keyin tekshirish

Render sizga shunga o'xshash URL beradi:

```text
https://tender-nazorat.onrender.com
```

Tekshirish:

```text
https://tender-nazorat.onrender.com/api/health
```

Javob ichida `storageMode` qiymati `supabase` bo'lishi kerak. Agar `local` bo'lsa, Supabase env kalitlari kiritilmagan yoki noto'g'ri.

## 6. Birinchi xavfsizlik ishlari

1. Admin bilan kiring: `admin / admin123`.
2. Admin parolini almashtirish uchun yangi admin parol funksiyasi kerak bo'lsa, alohida qo'shiladi. Hozircha public ishlatishda demo parolni real foydalanuvchilarga bermang.
3. Xodimlarni qayta yarating yoki mavjud demo xodimlarni o'chiring.
4. Telegram Chat ID larni xodim kartalariga kiriting.

## Bepul tarifdagi cheklov

Render Free ishlatilmasa uxlab qolishi mumkin. Birinchi ochishda 30-60 soniya kechikish bo'lishi tabiiy. Ma'lumotlar Supabase'da saqlangani uchun bu uxlab qolish ma'lumotlarni yo'qotmaydi.
