# PAAN PASAL v1.1

Offline-first PWA for paan shop accounting — **with login + cloud storage** (Supabase).

Aap aur aapke bhai dono login karke **same shop data** dekhoge. Data server pe safe rehta hai; browser clear hone pe bhi records nahi mitenge.

---

## Features

1. **Login / Sign up** — Supabase Auth (email + password)
2. **Cloud storage** — customers, sales, khata, payments on Supabase
3. **Offline** — IndexedDB cache; online hone pe auto sync
4. Dashboard, New Sale, Khata, Receive Payment, History, Reports
5. Backup JSON / CSV (extra safety)
6. English + Nepali

---

## Quick start

### 1. Supabase project (free)

1. [https://supabase.com](https://supabase.com) pe free account banao
2. **New project** create karo
3. **Project Settings → API** se copy karo:
   - Project URL
   - `anon` `public` key
4. **SQL Editor** me `supabase/schema.sql` ka poora content paste karke **Run**

### 2. App setup

```bash
cd PAAN-PASAL
cp .env.example .env
```

`.env` me values bharo:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

```bash
npm install
npm run dev
```

### 3. Accounts (aap + bhai)

1. App open → **Sign up** with aapki email
2. Bhai ko bhi **Sign up** karne do (alag email)
3. Dono same cloud data share karte hain (RLS: koi bhi logged-in user full access)

**Tip:** Supabase Dashboard → Authentication → Providers → Email  
Testing ke liye "Confirm email" disable kar sakte ho taaki turant login ho.

---

## Production build

```bash
npm run build
npm run preview
```

### Vercel

1. Repo push → Vercel import (Vite, output `dist`)
2. Environment Variables add karo:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy → iPhone pe **Add to Home Screen**

---

## Data safety

| Layer | Role |
|--------|------|
| **Supabase (cloud)** | Source of truth — permanent, shared |
| **IndexedDB** | Offline cache on device |
| **JSON backup** | Manual export (Settings / Backup page) |

- Logout se cloud data **delete nahi** hota
- Browser clear se local cache jata hai; login ke baad cloud se wapas aa jata hai
- Bhai aur aap same records dekhte ho

---

## Without Supabase

Agar `.env` me keys na ho to app **offline-only** mode me chal sakti hai (login gate band). Cloud features ke liye keys zaroori hain.

---

## Project structure

```
PAAN-PASAL/
├── supabase/schema.sql     # Run once in Supabase SQL Editor
├── src/
│   ├── lib/supabase.ts     # Client
│   ├── database/
│   │   ├── db.ts           # IndexedDB + cloud write hooks
│   │   └── cloud.ts        # Pull / push / upsert
│   ├── hooks/
│   │   ├── useAuth.tsx     # Login session
│   │   └── useApp.tsx      # Shop data + sync
│   └── pages/Login.tsx
└── .env.example
```

---

## Scripts

```bash
npm run dev      # local
npm run build    # production
npm test         # money unit tests
npm run lint     # TypeScript check
```

---

## License

MIT
