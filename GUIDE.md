# JOTOFA Group — Complete Project Guide

> **Single source of truth** for setting up and building the JOTOFA admin panel and ecosystem.
> Project root: `/home/msaba/Desktop/jotofa/`

---

## 📋 TABLE OF CONTENTS

1. [Prerequisites](#-prerequisites)
2. [Project Structure Overview](#-project-structure-overview)
3. [What Data Exists & Where](#-what-data-exists--where)
4. [Phase 1: Start Backend + Database](#-phase-1-start-backend--database)
5. [Phase 2: Fresh Admin From Template](#-phase-2-fresh-admin-from-template)
6. [Phase 3: Brand the Template (Colors + Logo)](#-phase-3-brand-the-template-colors--logo)
7. [Phase 4: Wire Authentication](#-phase-4-wire-authentication)
8. [Phase 5: Add Business Pages](#-phase-5-add-business-pages)
9. [Phase 6: Backend — Missing Endpoints](#-phase-6-backend--missing-endpoints)
10. [Phase 7: Public Site Cleanup](#-phase-7-public-site-cleanup)
11. [Template File Reference](#-template-file-reference)
12. [Admin Page Routes Plan](#-admin-page-routes-plan)
13. [Key Differences From Previous Attempt](#-key-differences-from-previous-attempt)

---

## ✅ PREREQUISITES

### 1.1 PostgreSQL Database
| Item | Value |
|------|-------|
| Status | ✅ Running (PID 38710) — verify with `pg_isready` |
| Data directory | `.pgdata/` |
| Port | 5432 |
| Database name | `jotofa_admin` |
| User | `jotofa` |
| Password | `jotofa2024` |

**Verify PostgreSQL is running:**
```bash
pg_isready
# Should return: /tmp:5432 - accepting connections
```

### 1.2 Python Virtual Environment
| Item | Value |
|------|-------|
| Location | `backend/.jotofavenv/` |
| Has packages | fastapi, uvicorn, sqlalchemy, asyncpg, etc. |

**Activate:**
```bash
cd /home/msaba/Desktop/jotofa/backend
source .jotofavenv/bin/activate
```

### 1.3 Template Source
| Item | Value |
|------|-------|
| Name | TailAdmin React Free v1.3.8 |
| Location | `/home/msaba/Desktop/Tailwind-Admin-Templates/` |
| React version | 18.2.0 |
| Tailwind CSS | 3.4.1 (uses `tailwind.config.cjs`) |
| Vite | 4.4.7 |
| Router | react-router-dom 6.14.2 |

**Key template deps:** apexcharts, flatpickr, react-apexcharts, react-hot-toast, react-icons, react-router-dom, jsvectormap

**Verify template exists:**
```bash
ls /home/msaba/Desktop/Tailwind-Admin-Templates/
# Should show: package.json, src/, public/, tailwind.config.cjs
```

### 1.4 Node.js
```bash
node --version   # Need 18+
npm --version
```

### 1.5 Assets to KEEP (DO NOT DELETE)
```
public/images/        → Logos, hero images, subsidiary brand images
  ├── jotofa-logo.png        ← Main logo
  ├── jotofa-hero-1.jpeg     ← Hero backgrounds  
  ├── jotofa-hero-2.jpeg
  ├── jotofa-hero-3.jpeg
  ├── cleaning.png           ← Subsidiary logos
  ├── courier.png
  ├── security.png
  ├── staffing.png
  ├── utec.png
  └── hero-bg.png

upload/               → User-submitted files (CVs, uploaded images)
backend/uploads/      → Backend file storage

public/images/ images are referenced by:
  - Backend seed data (points to /images/jotofa-logo.png etc.)
  - Public site components (hero backgrounds, subsidiary logos)
  - Future admin panel (logo, brand assets)
```

---

## 🗂 PROJECT STRUCTURE OVERVIEW

```
jotofa/                         ← Project root
│
├── backend/                    ← FastAPI API (KEEP - everything works)
│   ├── app/
│   │   ├── main.py             ← App entry, router registration
│   │   ├── config.py           ← DB: jotofa:jotofa2024@localhost:5432/jotofa_admin
│   │   ├── database.py         ← Async PostgreSQL engine
│   │   ├── models/models.py    ← 8 SQLAlchemy models
│   │   ├── schemas/schemas.py  ← Pydantic schemas
│   │   ├── api/                ← Route handlers (auth, dashboard, jobs, etc.)
│   │   └── utils/seed.py       ← Seeds DB on startup
│   ├── .jotofavenv/            ← Python virtual env
│   ├── run_server.py           ← Starts uvicorn on :8000
│   └── seed_data.py
│
├── admin/                      ← ADMIN (TO BE REPLACED with fresh template)
│
├── admin.backup/               ← Old custom admin (DELETE after reference)
│
├── src/                        ← Public site (KEEP + cleanup dead code)
│   ├── components/
│   │   ├── careers.tsx         ← Uses API ✅
│   │   ├── news.tsx            ← Hardcoded ❌
│   │   ├── news-detail.tsx     ← Hardcoded ❌
│   │   └── contact.tsx         ← Uses API ✅
│   ├── lib/
│   │   ├── api.ts              ← ✅ FastAPI client (KEEP)
│   │   └── db.ts               ← ❌ PrismaClient (DELETE - unused)
│   └── app/api/                ← ❌ Old Next.js API routes (DELETE)
│
├── public/
│   ├── images/                 ← ✅ Brand assets (KEEP)
│   └── admin/                  ← ❌ Old built admin (DELETE)
│
├── prisma/                     ← ❌ SQLite schema (DELETE - irrelevant)
├── upload/                     ← ✅ User files (KEEP)
└── GUIDE.md                    ← THIS FILE
```

---

## 🗄 WHAT DATA EXISTS & WHERE

All real data lives in **FastAPI + PostgreSQL**. The backend auto-seeds on startup:

| Data | Records | API Endpoint |
|------|---------|-------------|
| Admin user | `admin@jotofa.co.tz` / `admin123` | `POST /api/auth/login` |
| 6 subsidiaries | JOTOFA Group, UTEC, Courier, Cleaning, Security, Staffing | `GET /api/admin/subsidiaries` |
| 6 categories | IT, Supply Chain, Operations, Security, HR, Quality | `GET /api/admin/categories` |
| 8 jobs | Network Engineer, Logistics Coordinator, ... | `GET /api/admin/jobs` |
| Applications | Dynamic (submitted by public users) | `GET /api/admin/applications` |
| Contacts | Dynamic (submitted via contact form) | Needs backend endpoint |
| News | None yet — needs new model + endpoints | Pending |

**Default login:**
```
Email:    admin@jotofa.co.tz
Password: admin123
```

---

## 🔴 PHASE 1: Start Backend + Database

**Goal:** Get the API running.

### Step 1.1: Check PostgreSQL
```bash
pg_isready
# If not running:
pg_ctl -D .pgdata -l .pgdata/logfile start
```

### Step 1.2: Start FastAPI
```bash
cd /home/msaba/Desktop/jotofa/backend
source .jotofavenv/bin/activate
python run_server.py
# OR directly:
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 1.3: Verify
```bash
# Health check
curl http://localhost:8000/health
# → {"status":"ok"}

# API docs (open in browser):
# http://localhost:8000/docs

# Test login:
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@jotofa.co.tz","password":"admin123"}'
# → {"access_token":"...", "token_type":"bearer"}
```

**Expected output:** `✅ Database seeded successfully!`

---

## 🔴 PHASE 2: Fresh Admin From Template

**Goal:** Replace current admin with clean template. Keep ALL template pages.

### Step 2.1: Delete Current Admin
```bash
rm -rf /home/msaba/Desktop/jotofa/admin/
```

### Step 2.2: Copy Fresh Template
```bash
cp -r /home/msaba/Desktop/Tailwind-Admin-Templates /home/msaba/Desktop/jotofa/admin
```

### Step 2.3: Install Dependencies
```bash
cd /home/msaba/Desktop/jotofa/admin
npm install
```

### Step 2.4: Verify Template Runs
```bash
npm run dev
# Opens at http://localhost:3001
```

You should see the full template with:
- Dashboard with charts
- Calendar, Profile, Settings pages
- Forms, Tables, UI Elements
- Sign In / Sign Up
- Dark mode toggle
- Sidebar with all menu items

**Do not change anything yet. Just verify it works.**

---

## 🟡 PHASE 3: Brand the Template

**Goal:** Apply JOTOFA brand identity. Colors + logo only.

### Step 3.1: Edit tailwind.config.cjs
File: `admin/tailwind.config.cjs`

Change `primary` from `#3C50E0` to `#002040`:
```js
primary: '#002040',  // JOTOFA navy
```

Add JOTOFA brand colors:
```js
colors: {
  // ... existing colors ...
  'jotofa-navy': '#002040',
  'jotofa-gold': '#c8a45c',
  primary: '#002040',   // ← changed
  // ... rest unchanged ...
}
```

### Step 3.2: Replace Logo
```bash
# Copy JOTOFA logo to template location
cp /home/msaba/Desktop/jotofa/public/images/jotofa-logo.png \
   /home/msaba/Desktop/jotofa/admin/src/images/logo/logo.svg
```

Replace the small icon too:
```bash
cp /home/msaba/Desktop/jotofa/public/images/jotofa-logo.png \
   /home/msaba/Desktop/jotofa/admin/src/images/logo/logo-icon.svg
```

### Step 3.3: Update Page Titles
In `admin/src/App.tsx`, change titles from:
```tsx
"eCommerce Dashboard | TailAdmin - Tailwind CSS Admin Dashboard Template"
```
to:
```tsx
"Dashboard | JOTOFA Admin"
```

---

## 🟡 PHASE 4: Wire Authentication

**Goal:** Connect SignIn to FastAPI backend.

### Step 4.1: Create Auth Hook
`admin/src/hooks/useAuth.tsx`:
```typescript
// Auth context with JWT token in localStorage
// login(email, password) → POST /api/auth/login
// logout() → clear token, redirect to /auth/signin
// user → current user from decoded token or /api/auth/me
// isLoading → loading state
```

### Step 4.2: Create API Client
`admin/src/api/client.ts`:
```typescript
// Base URL: http://localhost:8000/api
// Auto-inject Bearer token from localStorage
// Handle 401 → redirect to /auth/signin
// Methods: authApi, jobsApi, categoriesApi, subsidiariesApi, applicationsApi, dashboardApi
```

### Step 4.3: Create TypeScript Interfaces
`admin/src/types/index.ts`:
```typescript
// Match FastAPI schemas: User, Job, Category, Subsidiary, Application, etc.
```

### Step 4.4: Update App.tsx
Add auth routing while keeping ALL template routes:
```tsx
// Public routes: /auth/signin
// Protected routes (wrapped in DefaultLayout): everything else
// AuthProvider wraps entire app
// Unauthenticated → redirect to /auth/signin
// Authenticated → normal flow
```

### Step 4.5: Test Login
```bash
# Open http://localhost:3001
# Should redirect to /auth/signin
# Login: admin@jotofa.co.tz / admin123
# Should redirect to Dashboard
```

---

## 🟡 PHASE 5: Add Business Pages

**Goal:** Add JOTOFA pages alongside template pages. Keep ALL template pages.

### Pages to Build

| Page | File | Backend API | Features |
|------|------|------------|----------|
| Jobs | `pages/Jobs.tsx` | `GET/POST/PUT/DELETE /api/admin/jobs` | CRUD, search, filters, form modal, detail expand |
| Categories | `pages/Categories.tsx` | `GET/POST/PUT/DELETE /api/admin/categories` | CRUD, form modal |
| Subsidiaries | `pages/Subsidiaries.tsx` | `GET/POST/PUT/DELETE /api/admin/subsidiaries` | CRUD, stats management |
| Applications | `pages/Applications.tsx` | `GET /api/admin/applications`, `PUT .../{id}` | Table, status badges, update, CSV export |
| Contacts | `pages/Contacts.tsx` | Wait for backend | List, view, mark read, CSV export |
| News | `pages/News.tsx` | Wait for backend | CRUD, rich text editor |

### Update Sidebar
In `admin/src/components/Sidebar/index.tsx`, ADD new menu groups after Settings:

```tsx
{/* New MANAGEMENT group after Settings */}
<h3 className="mb-4 ml-4 text-sm font-semibold text-bodydark2">MANAGEMENT</h3>
<li><NavLink to="/jobs">Jobs</NavLink></li>
<li><NavLink to="/categories">Categories</NavLink></li>
<li><NavLink to="/subsidiaries">Subsidiaries</NavLink></li>

<h3 className="mb-4 ml-4 text-sm font-semibold text-bodydark2">DATA</h3>
<li><NavLink to="/applications">Applications</NavLink></li>
<li><NavLink to="/contacts">Contacts</NavLink></li>
<li><NavLink to="/news">News</NavLink></li>
```

Use the same inline SVG icon pattern as existing sidebar items.

### Register Routes in App.tsx
```tsx
<Route path="/jobs" element={<><PageTitle title="Jobs | JOTOFA Admin" /><Jobs /></>} />
<Route path="/categories" element={<><PageTitle title="Categories | JOTOFA Admin" /><Categories /></>} />
<Route path="/subsidiaries" element={<><PageTitle title="Subsidiaries | JOTOFA Admin" /><Subsidiaries /></>} />
<Route path="/applications" element={<><PageTitle title="Applications | JOTOFA Admin" /><Applications /></>} />
<Route path="/contacts" element={<><PageTitle title="Contacts | JOTOFA Admin" /><Contacts /></>} />
<Route path="/news" element={<><PageTitle title="News | JOTOFA Admin" /><News /></>} />
```

---

## 🟠 PHASE 6: Backend — Missing Endpoints

**Goal:** Add News and Contacts API endpoints.

### 6.1: NewsArticle Model
Add to `backend/app/models/models.py`:
```python
class NewsArticle(Base):
    __tablename__ = "news_articles"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, index=True)
    excerpt = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    image = Column(String(500), nullable=True)
    author = Column(String(255), default="JOTOFA Group")
    category = Column(String(100), nullable=True)
    is_published = Column(Boolean, default=False)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
```

### 6.2: News Schemas
Add to `backend/app/schemas/schemas.py`:
- NewsArticleCreate, NewsArticleUpdate, NewsArticleResponse

### 6.3: Admin News API
`backend/app/api/admin_news.py`:
```
GET    /api/admin/news          → List all
GET    /api/admin/news/{id}     → Get one
POST   /api/admin/news          → Create
PUT    /api/admin/news/{id}     → Update
DELETE /api/admin/news/{id}     → Delete
```

### 6.4: Public News API
`backend/app/api/public_news.py`:
```
GET    /api/public/news          → List published
GET    /api/public/news/{slug}   → Get by slug
```

### 6.5: Admin Contacts API
```
GET    /api/admin/contacts       → List all
GET    /api/admin/contacts/{id}  → Get one
PUT    /api/admin/contacts/{id}  → Update status
```

### 6.6: Register in main.py
```python
from app.api import admin_news, public_news, admin_contacts
app.include_router(admin_news.router)
app.include_router(public_news.router)
app.include_router(admin_contacts.router)
```

---

## 🟢 PHASE 7: Public Site Cleanup

**Goal:** Remove dead code, update news to use API.

### 7.1: Delete Dead Code
```bash
rm -rf prisma/                          # SQLite schema (irrelevant)
rm -f src/lib/db.ts                     # PrismaClient (unused)
rm -rf src/app/api/                     # Old Next.js API routes
rm -rf public/admin/                    # Old built admin
rm -rf admin.backup/                    # Old admin source (after reference)
```

### 7.2: Clean package.json
Remove Prisma dependencies and scripts.

### 7.3: Update News to Use API
In `src/components/news.tsx` — replace hardcoded articles with:
```typescript
useEffect(() => {
  fetch('/api/public/news')
    .then(r => r.json())
    .then(setArticles);
}, []);
```

---

## 📁 TEMPLATE FILE REFERENCE

### Template Structure (TailAdmin Pro v1.3.8)

```
admin/
├── package.json                       ← React 18.2, Vite 4.4, Tailwind 3.4
├── vite.config.js                     ← Port 3001
├── tailwind.config.cjs                ← Tailwind v3 config
├── postcss.config.cjs
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── App.tsx                        ← All template routes
│   ├── css/
│   │   ├── satoshi.css               ← Satoshi font
│   │   └── style.css                 ← Main stylesheet
│   ├── fonts/                         ← Satoshi font files
│   ├── images/                        ← Template images
│   │   ├── logo/                      ← REPLACE with JOTOFA logo
│   │   ├── brand/                     ← Brand logos
│   │   ├── user/                      ← User avatars
│   │   └── ...                        ← Cards, country, cover, etc.
│   ├── layout/
│   │   └── DefaultLayout.tsx          ← Sidebar + Header + Main wrapper
│   ├── common/
│   │   └── Loader/index.tsx           ← Loading spinner
│   ├── hooks/
│   │   ├── useColorMode.tsx           ← KEEP
│   │   └── useLocalStorage.tsx        ← KEEP
│   ├── components/
│   │   ├── Sidebar/index.tsx          ← EDIT to add our pages
│   │   ├── Sidebar/SidebarLinkGroup.tsx ← For collapsible groups
│   │   ├── Header/index.tsx           ← KEEP
│   │   ├── Header/DarkModeSwitcher.tsx ← KEEP
│   │   ├── Header/DropdownUser.tsx    ← Wire to auth
│   │   ├── Header/DropdownNotification.tsx ← KEEP
│   │   ├── Header/DropdownMessage.tsx ← KEEP
│   │   ├── Charts/ChartOne.tsx        ← USE for dashboard
│   │   ├── Charts/ChartTwo.tsx        ← USE for dashboard
│   │   ├── Charts/ChartThree.tsx      ← USE for dashboard
│   │   ├── Tables/TableOne.tsx        ← USE for data tables
│   │   ├── Tables/TableTwo.tsx        ← USE
│   │   ├── Tables/TableThree.tsx      ← USE
│   │   ├── Forms/DatePicker/          ← USE in job forms
│   │   ├── Forms/SelectGroup/         ← USE in forms
│   │   ├── Forms/MultiSelect.tsx      ← USE
│   │   ├── Switchers/SwitcherOne.tsx  ← USE for toggles
│   │   ├── Switchers/SwitcherTwo.tsx  ← USE
│   │   ├── Switchers/SwitcherThree.tsx ← USE
│   │   ├── Switchers/SwitcherFour.tsx ← USE
│   │   ├── Breadcrumbs/Breadcrumb.tsx ← USE
│   │   ├── CardDataStats.tsx          ← USE for stat cards
│   │   ├── ClickOutside.tsx           ← USE utility
│   │   ├── PageTitle.tsx              ← USE
│   │   ├── Chat/ChatCard.tsx          ← KEEP (don't use)
│   │   ├── Checkboxes/*               ← KEEP
│   │   ├── Dropdowns/*                ← KEEP
│   │   ├── Maps/MapOne.tsx            ← KEEP
│   │   ├── ModalSettings.tsx          ← KEEP (template)
│   │   └── TableSettings.tsx          ← KEEP
│   └── pages/
│       ├── Dashboard/ECommerce.tsx    ← KEEP (wire to real data)
│       ├── Authentication/SignIn.tsx   ← KEEP (wire auth)
│       ├── Authentication/SignUp.tsx   ← KEEP
│       ├── Calendar.tsx               ← KEEP
│       ├── Chart.tsx                  ← KEEP
│       ├── Profile.tsx                ← KEEP
│       ├── Settings.tsx               ← KEEP
│       ├── Tables.tsx                 ← KEEP
│       ├── Form/FormElements.tsx      ← KEEP
│       ├── Form/FormLayout.tsx        ← KEEP
│       └── UiElements/Alerts.tsx      ← KEEP
│           UiElements/Buttons.tsx     ← KEEP
│       ├── Jobs.tsx                   ← WE BUILD
│       ├── Categories.tsx             ← WE BUILD
│       ├── Subsidiaries.tsx           ← WE BUILD
│       ├── Applications.tsx           ← WE BUILD
│       ├── Contacts.tsx               ← WE BUILD
│       └── News.tsx                   ← WE BUILD
└── public/
    └── favicon.ico
```

---

## 🗺 ADMIN ROUTES PLAN

### Final Route Structure

```
/admin/                          ← basename="/admin"
├── /auth/signin                ← Login (no auth required)
├── /                          ← Dashboard
├── /calendar                   ← Template
├── /profile                    ← Template
├── /settings                   ← Template
├── /forms/form-elements       ← Template
├── /forms/form-layout         ← Template
├── /tables                     ← Template
├── /chart                      ← Template
├── /ui/alerts                  ← Template
├── /ui/buttons                 ← Template
├── /jobs                       ← OUR PAGE
├── /categories                 ← OUR PAGE
├── /subsidiaries               ← OUR PAGE
├── /applications               ← OUR PAGE
├── /contacts                   ← OUR PAGE
└── /news                       ← OUR PAGE
```

### Final Sidebar

```
MENU:
├── 📊 Dashboard
├── 📅 Calendar
├── 👤 Profile
├── 📋 Forms ▼
│   ├── Form Elements
│   └── Form Layout
├── 📋 Tables
├── ⚙️ Settings

MANAGEMENT:              ← NEW
├── 💼 Jobs
├── 🏷 Categories
├── 🏢 Subsidiaries

DATA:                    ← NEW
├── 📄 Applications
├── 📞 Contacts
├── 📰 News

OTHERS:
├── 📈 Chart
├── 🎨 UI Elements ▼
│   ├── Alerts
│   └── Buttons
├── 🔐 Authentication ▼
│   ├── Sign In
│   └── Sign Up
```

---

## ⚠️ KEY DIFFERENCES FROM PREVIOUS ATTEMPT

### What Went Wrong Before

| Issue | What I Did (Wrong) | What We Should Do (Right) |
|-------|-------------------|--------------------------|
| **Tailwind version** | Used Tailwind v4 with new `@theme` CSS directive | Use template's built-in Tailwind v3 with `tailwind.config.cjs` |
| **React version** | Used React 19 with Vite 6 (new install) | Use template's React 18.2 with Vite 4.4 |
| **Template pages** | Deleted Calendar, Profile, Settings, Forms, Tables, etc. | Keep ALL template pages |
| **Sidebar** | Replaced with my own custom sidebar | Edit the template's sidebar to ADD items |
| **Icons** | Used Lucide React (added dependency) | Use template's inline SVG icons |
| **Charts** | Built my own ChartOne/Two/Three | Use template's existing chart components |
| **Approach** | "Port old admin logic" mentality | "Keep template, add our pages alongside" |
| **Verification** | Never showed you the working template | Verify at each step before moving on |

### What to Reference From `admin.backup/` (Patterns, Not Code)
- `api/client.ts` → API wrapper architecture
- `hooks/useAuth.tsx` → Auth context design  
- `types/index.ts` → Interface patterns
- `pages/Jobs.tsx` → CRUD workflow (the logic, not the UI)

### Template Components to Use (Don't Rebuild These)
| Template Component | Use For |
|-------------------|---------|
| `CardDataStats.tsx` | Dashboard stat cards |
| `ChartOne.tsx` | Area chart (monthly apps) |
| `ChartTwo.tsx` | Bar chart (jobs vs apps) |
| `ChartThree.tsx` | Donut chart (status %) |
| `TableOne.tsx` | Data tables |
| `DatePickerOne.tsx` | Date inputs |
| `SelectGroupOne.tsx` | Dropdowns |
| `SwitcherOne.tsx` | Toggles |
| `Breadcrumb.tsx` | Breadcrumbs |

---

## 📐 SUMMARY: THE WORK ORDER

```
STEP 0: VERIFY PREREQUISITES
├── PostgreSQL running? (pg_isready)
├── Backend starting? (python run_server.py)
├── Template exists? (ls /path/to/template)
└── Brand assets safe? (ls public/images/)

STEP 1: FRESH ADMIN (delete + copy template)
├── rm -rf admin/
├── cp -r template admin/
├── cd admin && npm install
└── npm run dev → SEE IT WORKING

STEP 2: BRAND (colors + logo)
├── tailwind.config.cjs → primary: #002040
├── Replace logo in src/images/logo/
└── Update page titles

STEP 3: AUTH
├── Create hooks/useAuth.tsx
├── Create api/client.ts
├── Create types/index.ts
├── Update App.tsx routing
└── TEST: login with admin@jotofa.co.tz / admin123

STEP 4: ADD PAGES (one at a time)
├── Jobs (CRUD)
├── Categories (CRUD)
├── Subsidiaries (CRUD)
├── Applications (list + status)
├── Update sidebar
└── Update App.tsx routes

STEP 5: BACKEND ENDPOINTS
├── NewsArticle model + migration
├── Admin news CRUD
├── Public news endpoints
├── Admin contacts endpoints
└── Register routers

STEP 6: REMAINING PAGES
├── Contacts page
├── News page
└── CSV export

STEP 7: PUBLIC SITE CLEANUP
├── Delete prisma/ + db.ts + app/api/
├── Delete public/admin/ + admin.backup/
├── Update news components
└── Clean package.json

STEP 8: REVIEW FILTER
├── Review all template pages
├── Decide what to keep vs remove
└── Remove what you don't need
```
