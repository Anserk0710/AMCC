# AMCC — Asset & Maintenance Command Center

Modern **multi-tenant** web app starter untuk **asset tracking** + **ticketing workflow** + **bento dashboard**. Dibangun untuk dev/portfolio yang *production-minded*: **Org scoping**, **RBAC**, QR label untuk asset, dan auto logout saat idle.

> Status: ✅ Phase 0 (Foundation) + ✅ Phase 1 (MVP.1–MVP.4) selesai.

---

## ✨ Highlights

* **Multi-tenant**: setiap data selalu ter-scope oleh `orgId`
* **RBAC**:

  * `ADMIN`: full access
  * `TECHNICIAN`: akses terbatas (mis. org settings & destructive actions dibatasi)
* **Assets CRUD** + QR code label (scan → langsung ke halaman detail asset)
* **Tickets CRUD** + lifecycle workflow + assignment ke technician
* **Dashboard (Bento)**: KPI real-time dari database + “Due Soon” (MVP approach)
* **Auto Logout Idle**: logout otomatis setelah tidak ada aktivitas selama 30 menit

---

## 🧱 Tech Stack

* **Next.js (App Router)** + **TypeScript**
* **TailwindCSS** + **shadcn/ui** (dark-first, modern UI baseline)
* **Prisma** ORM
* **PostgreSQL** via **Docker Compose**
* **Zod** validation
* **bcryptjs** password hashing
* **qrcode** untuk QR label asset

---

## ✅ Implemented Scope (Phase 1)

### MVP.1 — Auth + Multi-Tenant + RBAC

* Models: `User`, `Organization`, `Membership(role)`, `Session`
* Login/Logout (httpOnly cookie session)
* Route protection (`/app/*`)
* Org switcher (untuk user yang punya banyak org)
* Guard server-side: user hanya bisa lihat data org yang dia punya membership

### MVP.2 — Assets (CRUD) + QR Label

* Fields: `name`, `location`, `serialNumber?`, `status`, `orgId`
* **QR Code** yang mengarah ke halaman detail asset
* Assets list: search + pagination
* Asset form: create/edit
* Asset detail: QR label + actions

### MVP.3 — Tickets (CRUD) + Status + Assignment

* Fields: `title`, `description`, `priority`, `status`, `orgId`, `assetId?`, `assigneeUserId?`
* Workflow: `OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED`
* Assignment ke technician
* Tickets list: filter status/priority + pagination
* Ticket detail: change status + assign technician

### MVP.4 — Dashboard (Bento)

* KPI cards:

  * Open tickets
  * In progress tickets
  * Resolved this week
* “Due soon” indicator (MVP approach):

  * `Asset.nextServiceDate`
* Empty states + loading states
* Data KPI berasal dari database (bukan mock)

---

## 🗂️ Route Map (App)

Public:

* `/` — Landing
* `/login` — Login

Authenticated (protected):

* `/app` → redirect ke org pertama
* `/app/[orgSlug]/dashboard`
* `/app/[orgSlug]/assets`
* `/app/[orgSlug]/assets/new`
* `/app/[orgSlug]/assets/[assetId]`
* `/app/[orgSlug]/assets/[assetId]/edit`
* `/app/[orgSlug]/tickets`
* `/app/[orgSlug]/tickets/new`
* `/app/[orgSlug]/tickets/[ticketId]`
* `/app/[orgSlug]/settings` (ADMIN only)

---

## 🧩 Folder Structure

Berikut struktur folder proyek (ringkas) untuk memudahkan navigasi dan kontribusi:

```text
projek-real-asset-maintenance-cc/
├── .gitignore
├── components.json
├── docker-compose.yml
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── prisma.config.ts
├── README.md
├── TODO.md
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
│       ├── migration_lock.toml
│       └── [migration_folders]/
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
└── src/
    ├── app/
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── middleware.ts
    │   ├── page.tsx
    │   ├── app/
    │   │   └── [orgSlug]/
    │   │       ├── layout.tsx
    │   │       ├── org-shell.tsx
    │   │       ├── page.tsx
    │   │       ├── assets/
    │   │       │   ├── action.ts
    │   │       │   ├── assets-client.tsx
    │   │       │   ├── page.tsx
    │   │       │   ├── _components/
    │   │       │   │   ├── asset-form.tsx
    │   │       │   │   ├── confirm-dialog.tsx
    │   │       │   │   ├── copy-link-button.tsx
    │   │       │   │   └── delete-confirm-button.tsx
    │   │       │   ├── [assetId]/
    │   │       │   │   ├── page.tsx
    │   │       │   │   └── edit/
    │   │       │   │       └── page.tsx
    │   │       │   └── new/
    │   │       │       └── page.tsx
    │   │       ├── dashboard/
    │   │       │   ├── dashboard-client.tsx
    │   │       │   ├── loading.tsx
    │   │       │   └── page.tsx
    │   │       ├── settings/
    │   │       │   └── page.tsx
    │   │       └── tickets/
    │   │           ├── action.ts
    │   │           ├── page.tsx
    │   │           ├── tickets-client.tsx
    │   │           ├── _components/
    │   │           │   ├── assignee-select.tsx
    │   │           │   ├── confirm-dialog.tsx
    │   │           │   ├── delete-confirm-button.tsx
    │   │           │   ├── ticket-form.tsx
    │   │           │   └── ticket-quick-actions.tsx
    │   │           ├── [ticketId]/
    │   │           │   ├── page.tsx
    │   │           │   └── edit/
    │   │           │       └── page.tsx
    │   │           └── new/
    │   │               └── page.tsx
    │   ├── login/
    │   │   ├── action.ts
    │   │   └── page.tsx
    │   └── logout/
    │       ├── action.ts
    │       └── route.ts
    ├── components/
    │   ├── auth/
    │   │   └── idle-logout.tsx
    │   └── ui/
    │       ├── badge.tsx
    │       ├── button.tsx
    │       ├── card.tsx
    │       ├── dropdown-menu.tsx
    │       ├── input.tsx
    │       ├── label.tsx
    │       ├── select.tsx
    │       ├── separator.tsx
    │       └── textarea.tsx
    ├── lib/
    │   ├── utils.ts
    │   └── validators.ts
    └── server/
        ├── db.ts
        └── auth/
            ├── constants.ts
            ├── guard.ts
            └── session.ts
```

---

## 🔐 Authorization Rules (RBAC)

Public:

* `/` — Landing
* `/login` — Login

Authenticated (protected):

* `/app` → redirect ke org pertama
* `/app/[orgSlug]/dashboard`
* `/app/[orgSlug]/assets`
* `/app/[orgSlug]/assets/new`
* `/app/[orgSlug]/assets/[assetId]`
* `/app/[orgSlug]/assets/[assetId]/edit`
* `/app/[orgSlug]/tickets`
* `/app/[orgSlug]/tickets/new`
* `/app/[orgSlug]/tickets/[ticketId]`
* `/app/[orgSlug]/settings` (ADMIN only)

---

## 🔐 Authorization Rules (RBAC)

**ADMIN**

* Full CRUD assets & tickets
* Bisa assign ticket ke siapa pun di dalam org
* Bisa akses org settings

**TECHNICIAN**

* Tidak bisa akses org settings
* Akses destructive dibatasi (mis. delete)
* Tidak bisa lihat data org lain (org scoping strict)

> Semua policy enforcement dilakukan server-side via guards (bukan hanya UI).

---

## ⏳ Idle Auto Logout

* Area `/app/*` otomatis logout jika **tidak ada aktivitas** selama **30 menit**
* Aktivitas: mouse, keyboard, scroll, touch, pointer
* Sync multi-tab via `localStorage` key broadcast

---

## 🚀 Getting Started (Local Dev)

### 1 Prerequisites

* Node.js **18+** (disarankan 20+)
* pnpm
* Docker Desktop (Windows) / Docker Engine

### 2 Install dependencies

```bash
pnpm install
```

### 3 Start PostgreSQL (Docker)

```bash
docker compose up -d
```

### 4 Configure environment variables

Buat file `.env`:

```env
# PostgreSQL
DATABASE_URL="postgresql://amcc:amcc_password@localhost:5432/amcc_db?schema=public"

# Optional (recommended for correct QR base URL in production)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> Pastikan value DB sesuai dengan `docker-compose.yml` Anda.

### 5 Prisma migrate + generate

```bash
pnpm prisma migrate dev
pnpm prisma generate
```

### 6 Seed demo data

```bash
pnpm prisma db seed
```

### 7 Run dev server

```bash
pnpm dev
```

Open: `http://localhost:3000`

---

## 🔑 Demo Credentials (Seed)

> Credential ini bergantung pada seed Anda. Default yang direkomendasikan:

**ADMIN**

* Email: `demo@amcc.local`
* Password: `DemoPassword123!`
* Org: `demo`, `acme` (untuk test org switcher)

**TECHNICIAN**

* Email: `tech@amcc.local`
* Password: `TechPassword123!`
* Org: `demo`

---

## 🧪 Quick Test Checklist

### Multi-tenant scoping

* Buat asset/ticket di org `demo`
* Coba akses di org `acme` dengan ID yang sama → harus `not found` / blocked

### RBAC

* Login TECHNICIAN:

  * Tidak bisa akses `/settings`
  * Tidak ada tombol destructive di UI (dan server action tetap block)

### Ticket workflow

* Pastikan transisi hanya valid:
  `OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED`

### Asset QR

* Scan QR di asset detail → membuka URL asset detail yang benar

### Dashboard metrics

* KPI berubah sesuai data di database
* Due soon muncul jika `nextServiceDate` berada dalam 7 hari ke depan

---

## 📦 Scripts (Common)

```bash
pnpm dev
pnpm build
pnpm start

pnpm prisma studio
pnpm prisma migrate dev
pnpm prisma db seed
```

---

## 🧭 Roadmap (Next)

* V1: Comment thread untuk ticket
* V1: Preventive Maintenance (schedules + checklist)
* V1: Upload attachment (foto/Invoice)
* V2: Reporting, export, KPI advanced

---

## 🛡️ Notes

* Session disimpan server-side di tabel `Session` (DB) + cookie httpOnly di browser.
* Semua query penting selalu include `orgId` untuk mencegah cross-tenant access.
* Implementasi ini dibuat untuk dev/portfolio namun sudah mengikuti prinsip security baseline.

---

## 📄 License

MIT (atau sesuaikan dengan kebutuhan Anda).
