# JOTOFA Group — Master Project Worklog

> Project root: `/home/msaba/Desktop/jotofa/`
> This is the master reference document capturing the COMPLETE project ecosystem — every component, model, API, decision, discovery, and planned work.
> Last updated: 2025-05-25

---

## 🚀 QUICK START (How to Run Everything)

### Prerequisites
- Node.js 18+ 
- Python 3.11+
- PostgreSQL running (Docker or local)

### Start Commands

```bash
# Terminal 1: Backend API (FastAPI on port 8000)
cd /home/msaba/Desktop/jotofa/backend
source venv/bin/activate   # or: source .venv/bin/activate
python run_server.py       # Starts uvicorn on :8000

# Terminal 2: Public Site (Next.js on port 3000)
cd /home/msaba/Desktop/jotofa
npm run dev                # Starts Next.js dev server

# Terminal 3: Admin Panel (Vite on port 5173)
cd /home/msaba/Desktop/jotofa/admin
npm run dev                # Starts Vite dev server
```

**Access URLs:**
- Public site: http://localhost:3000
- Admin panel: http://localhost:5173
- Backend API: http://localhost:8000
- API docs: http://localhost:8000/docs (Swagger UI)

### Database

PostgreSQL runs locally. The backend's `config.py` points to:
```
postgresql+asyncpg://postgres:postgres@localhost:5432/jotofa_db
```

To seed initial data (admin user, subsidiaries, jobs, etc.):
```bash
cd /home/msaba/Desktop/jotofa/backend
source venv/bin/activate
python seed_data.py
```

**Default admin login:**
- Email: `admin@jotofa.co.tz`
- Password: (set in seed data / config)

---

## 📋 TABLE OF CONTENTS

1. [Project Overview](#-project-overview)
2. [Site Structure & Routing](#-site-structure--routing)
3. [Design System & Brand Identity](#-design-system--brand-identity)
4. [Component Architecture](#-component-architecture)
5. [Backend Architecture](#-backend-architecture)
6. [Admin Panel](#-admin-panel)
7. [UTEC E-Commerce (External)](#-utec-e-commerce-external)
8. [Email System (Planned)](#-email-system-planned)
9. [SEO Strategy (Low Priority)](#-seo-strategy-low-priority)
10. [Complete Inventory of All Work](#-complete-inventory-of-all-work)
11. [Decisions Record](#-decisions-record)
12. [Pending Questions for User](#-pending-questions-for-user)

---

## 📁 PROJECT FILE STRUCTURE

```
/home/msaba/Desktop/jotofa/
├── src/                          # Public site (Next.js)
│   ├── app/                      # App router (layout.tsx, page.tsx)
│   │   ├── layout.tsx            # Root layout with navbar + footer
│   │   ├── page.tsx              # Homepage (renders page-context)
│   │   └── globals.css           # Global styles
│   ├── components/
│   │   ├── navbar.tsx            # Main navigation
│   │   ├── footer.tsx            # Site footer
│   │   ├── hero.tsx              # Homepage hero slider
│   │   ├── whatsapp-button.tsx   # Floating WhatsApp
│   │   ├── scroll-reveal.tsx     # Animation utilities
│   │   ├── job-apply-modal.tsx   # Job application form
│   │   └── pages/                # Page components
│   │       ├── home.tsx, about.tsx, strategy.tsx, csr.tsx
│   │       ├── news.tsx, careers.tsx, contact.tsx
│   │       ├── utec.tsx, courier.tsx, cleaning.tsx
│   │       ├── security.tsx, staffing.tsx
│   │       └── ...
│   ├── lib/
│   │   └── page-context.tsx      # State-based routing (the hash-router)
│   └── public/images/            # Static images
│
├── backend/                      # Backend API (FastAPI)
│   ├── app/
│   │   ├── main.py               # App entry, CORS, router registration
│   │   ├── config.py             # Settings (DB URL, secrets, upload dir)
│   │   ├── database.py           # Async engine + session
│   │   ├── models/models.py      # SQLAlchemy models
│   │   ├── schemas/schemas.py    # Pydantic schemas
│   │   └── api/                  # Route handlers
│   ├── alembic/                  # DB migrations
│   ├── uploads/                  # File uploads
│   ├── seed_data.py              # Database seeder
│   └── requirements.txt
│
├── admin/                        # Admin panel (Vite + React)
│   ├── src/
│   │   ├── App.tsx               # Routes + auth provider
│   │   ├── api/client.ts         # API client
│   │   ├── types/index.ts        # TypeScript interfaces
│   │   ├── hooks/useAuth.ts      # JWT auth
│   │   ├── components/           # Layout, Sidebar, Modal, StatCard
│   │   └── pages/                # Login, Dashboard, Jobs, Subsidiaries, Categories, Applications
│   └── package.json
│
├── worklog.md                    # THIS FILE
├── package.json                  # Root (public site) dependencies
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json

# External resources:
/home/msaba/Desktop/Tailwind-Admin-Templates/   # Template source (for admin upgrade)
```

---

## 🏗️ PROJECT OVERVIEW

**JOTOFA GROUP** — Diversified holding company based in Dar es Salaam, Tanzania.

### The 5 Subsidiaries

| # | Subsidiary | Sector | Business Type | Has Own Store? |
|---|---|---|---|---|
| 1 | **UTEC Solutions** | ICT & Telecommunications | Products (radios, security equipment) | ✅ YES — Vue 3 SPA at 62.171.145.39:8031 |
| 2 | **Courier & Logistics** | Delivery/Logistics | Services (door-to-door delivery) | ❌ No — Service page |
| 3 | **Cleaning & Maids** | Professional Cleaning | Services (office/home cleaning) | ❌ No — Service page |
| 4 | **Security** | Security Services | Services (guard, surveillance, consulting) | ❌ No — Service page |
| 5 | **Staffing & Labour** | Workforce Solutions | Services (recruitment, temp staffing) | ❌ No — Service page |

### The 4 Technical Systems

```
┌─────────────────────────────────────────────────────────┐
│                    MAIN SITE (Next.js 14, Port 3000)     │
│                    ADMIN PANEL (Vite+React, Port 5173)   │
│                    BACKEND API (FastAPI, Port 8000)      │
│                    UTEC STORE (Vue 3, 62.171.145.39:8031) │
└─────────────────────────────────────────────────────────┘
```


## 🗺️ SITE STRUCTURE & ROUTING

### THE CRITICAL PROBLEM: Hash-Based Routing

The entire public site uses **React state-based routing** (`page-context.tsx`), NOT Next.js file-based routing. When a user clicks "UTEC" or "Careers", the URL stays as `/` — only the rendered component changes.

**Consequences:**
- Google crawls only ONE URL (`/`)
- ALL pages share the SAME `<title>` and `<meta>` tags
- No individual page indexing
- No shareable URLs (can't send `jotofa.co.tz/careers`)

### Current Virtual Pages vs Real URLs

| Virtual "Page" | Current "URL" | What Google Sees | Indexable? |
|---|---|---|---|
| Home | `/` | Homepage | ⚠️ Only indexable page |
| About Us | `/#about` | Same as homepage | ❌ No |
| Strategy | `/#strategy` | Same as homepage | ❌ No |
| CSR | `/#csr` | Same as homepage | ❌ No |
| News | `/#news` | Same as homepage | ❌ No |
| News Detail | `/#news-detail-{id}` | Same as homepage | ❌ No |
| Careers | `/#careers` | Same as homepage | ❌ No |
| Contact | `/#contact` | Same as homepage | ❌ No |
| UTEC | `/#utec` | Same as homepage | ❌ No |
| Courier | `/#courier` | Same as homepage | ❌ No |
| Cleaning | `/#cleaning` | Same as homepage | ❌ No |
| Security | `/#security` | Same as homepage | ❌ No |
| Staffing | `/#staffing` | Same as homepage | ❌ No |

### How Navigation Works

```typescript
// page-context.tsx
type PageId = 'home' | 'about' | 'strategy' | 'csr' | 'news' | 'news-detail' | 
              'careers' | 'contact' | 'utec' | 'courier' | 'cleaning' | 'security' | 'staffing';

const [activePage, setActivePage] = useState<PageId>('home');
// Navbar calls setActivePage('utec') — no URL change
// page.tsx renders the component for activePage — no server request
```

### Navbar Structure (navbar.tsx)

**Desktop:** Floating pill navigation, centered
- Left: Logo → Home
- Center pills: Home | Our Businesses ▼ (mega) | About Us ▼ (3 items) | News | Resources ▼ (3 items) | Careers
- Right: Lang toggle | Theme toggle | Phone | CTA button

**Our Businesses Mega Dropdown (640px):**
```
┌─ 45% ─────────────────┬───── 55% ──────────────────────┐
│  ◉ UTEC Solutions     │  [Image Preview Stack]         │
│  ○ Courier & Logistics│  Shows prev 15% / cur 70% / next 15% │
│  ○ Cleaning & Maids   │  Hover = scale transition      │
│  ○ Security           │                                  │
│  ○ Staffing & Labour  │                                  │
│  [View All →]         │                                  │
└───────────────────────┴──────────────────────────────────┘
```

**Mobile:** Slide-in drawer (300px), expandable sections


---

## 🎨 DESIGN SYSTEM & BRAND IDENTITY

### Primary Brand Colors

| Token | Hex | Usage |
|---|---|---|
| `jotofa-navy` | `#002040` | Primary: headers, buttons, backgrounds |
| `jotofa-gold` | `#c8a45c` | Accent: highlights, gradient headings, CTAs |
| `jotofa-navy-50` | `#e6edf3` | Light backgrounds, card surfaces |
| `jotofa-navy-100` | `#b3c8db` | Borders, dividers, muted text |
| `jotofa-navy-900` | `#00070d` | Dark mode backgrounds |

### Subsidiary Brand Colors

| Subsidiary | Color | Hex | Tailwind Class |
|---|---|---|---|
| UTEC Solutions | Cyan | `#06b6d4` | `utec-cyan` |
| Courier & Logistics | Orange | `#f97316` | `courier-orange` |
| Cleaning & Maids | Green | `#10b981` | `cleaning-green` |
| Security | Red | `#dc2626` | `security-red` |
| Staffing & Labour | Purple | `#8b5cf6` | `staffing-purple` |

### Design Language

| Pattern | Implementation | Where Used |
|---|---|---|
| Glassmorphism | `backdrop-blur-md bg-white/10` | Hero overlays, navbar |
| Gradient text | `bg-gradient-to-r from-gold via-gold/80 to-gold bg-clip-text text-transparent` | Section headings |
| Entrance animations | framer-motion with ScrollReveal, StaggerContainer | Every page |
| Dark mode | next-themes with `dark:` variants | Global |
| Grid background | SVG pattern | Homepage hero |
| Pill navigation | `rounded-full` with gap-1 | Navbar |
| Card hover lift | `hover:-translate-y-1 hover:shadow-lg` | Feature cards, job cards |
| Gold gradient line | `h-1 w-20 bg-gradient-to-r from-gold to-gold/40` | Section dividers |

---

## 🔧 COMPONENT ARCHITECTURE

### Core Layout Components

| File | Lines | Purpose | Status |
|---|---|---|---|
| `navbar.tsx` | ~350 | Main nav with mega dropdowns, mobile drawer, theme/lang toggle | ✅ Done |
| `footer.tsx` | ~150 | Site footer, 6-col grid, social icons, scroll-to-top | ✅ Done |
| `whatsapp-button.tsx` | ~60 | Floating WhatsApp, bottom-6 right-6, pulse animation | ✅ Done |
| `hero.tsx` | ~200 | Homepage slider with auto-play/pause | ✅ Done |
| `scroll-reveal.tsx` | ~50 | Animation utilities (ScrollReveal, StaggerContainer, FadeIn) | ✅ Done |

### Page Components

| File | Status | Data Source | Notes |
|---|---|---|---|
| `home.tsx` | ✅ Done | Static | Landing page with all sections |
| `about.tsx` | ✅ Done | Static | Company history timeline |
| `strategy.tsx` | ✅ Done | Static | Vision, mission, strategic pillars |
| `csr.tsx` | ✅ Done | Static | Social impact programs |
| `news.tsx` | ✅ Done | **HARDCODED** | ❌ Should fetch from API |
| `news-detail.tsx` | ✅ Done | **HARDCODED** | ❌ Should fetch by slug |
| `careers.tsx` | ✅ Done (1200+ lines) | **HARDCODED jobs** | 5+ redesign iterations |
| `contact.tsx` | ✅ Done | POST to API | Form → /api/public/contacts |
| `utec.tsx` | ✅ Done | Static | ❌ Missing link to external store |
| `courier.tsx` | ✅ Done | Static | Service brochure |
| `cleaning.tsx` | ✅ Done | Static | Service brochure |
| `security.tsx` | ✅ Done | Static | Service brochure |
| `staffing.tsx` | ✅ Done | Static | Service brochure |
| `job-apply-modal.tsx` | ✅ Done | Form + Uploads | CV, cover letter, certificates, deadline validation |

### Careers Page Structure (Reyes Holdings style)

```
HERO — Navy gradient, stat counters (1200+ Employees, 5 Subsidiaries, 8 Open Positions)
WHY JOIN — 4 perk cards (Career Growth, Benefits, Impact, Flexibility)
PILL TABS — [All] [UTEC] [Courier] [Cleaning] [Security] [Staffing]
SEARCH + FILTERS — Search bar, Category dropdown, Company dropdown, Active filter chips
JOB LISTINGS — Card-based rows with:
  ├── Job ID | Title | Remote badge
  ├── 📍 Location | 💼 Type | 🏢 Company
  ├── 📅 Deadline with urgency badge (green/amber/red)
  ├── [Apply Now] [🔖 Save] [↗ Share]
  └── ▼ Expand → Tabbed detail (Qualifications, Responsibilities, Requirements, Benefits)
PAGINATION — Page numbers, items per page dropdown
CTA BANNER — "Don't see the right role? Send your CV"
```

### News Page — Audited Data Structure (from news-detail.tsx)

```typescript
// The frontend NewsArticle interface expects these fields:
interface NewsArticle {
  category: string;        // Display name: "Company News", "Innovation", etc.
  categoryKey: string;     // Key for styling: "group" | "utec" | "csr" | "innovation" | "logistics"
  categoryColor: string;   // Tailwind text color class
  categoryBg: string;      // Tailwind background class
  categoryBorder: string;  // Tailwind border class
  title: string;           // Article headline
  excerpt: string;         // Short description shown in news listing
  date: string;            // Formatted date: "Jan 15, 2025"
  readTime: string;        // "5 min read" — can be calculated from content length
  image: string;           // Featured image path
  content?: string;        // Full article body (currently generated by generateArticleContent())
}

// Additionally, each article has auto-generated content via a content map
// keyed by article title. The generated content includes:
// - lead (intro paragraph)
// - paragraphs (body paragraphs)
// - pullQuote + pullQuoteAuthor
// - subheading1 + subheading2
// - bulletList1 + bulletList2
// 
// CategoryKey maps to tags:
const categoryTags = {
  group: ["Corporate Strategy", "East Africa", "Growth", "Holding Company"],
  utec: ["ICT", "Smart City", "5G", "Telecommunications", "Digital Infrastructure"],
  csr: ["Sustainability", "Reforestation", "Community Impact", "Environmental"],
  innovation: ["Digital Transformation", "Technology", "AI & ML", "Cloud"],
  logistics: ["Same-Day Delivery", "Logistics", "E-Commerce", "Fleet Management"],
};

// Images per categoryKey (fallback):
const imageMap = {
  utec: "/images/utec.png",
  csr: "/images/cleaning.png",
  innovation: "/images/jotofa-hero-2.jpeg",
  logistics: "/images/courier.png",
  group: "/images/jotofa-hero-1.jpeg",
};
```

**IMPORTANT: Backend model must return all fields the frontend expects.**
The content is currently generated by a hardcoded `generateArticleContent()` function.
Once we build the backend, the admin will create full articles with:
- Title, slug, excerpt
- Full HTML content (using Tiptap rich text editor with image upload)
- Featured image (hero image for article card)
- Author, category, categoryKey
- Published status with publish date
- readTime will be auto-calculated from content length

**Tiptap features needed:**
- Bold, italic, underline
- Headings (h1, h2, h3)
- Bullet lists, numbered lists
- Links (with URL input)
- **Image upload** — upload image → stored in backend → inserted into editor
- Blockquote
- Auto-save draft to localStorage every 5-10 seconds
- Explicit "Publish" button to make article live
- "Save as Draft" button to save without publishing

---

## 🗄️ BACKEND ARCHITECTURE

### Tech Stack
- **Framework:** FastAPI (Python 3.11+)
- **ORM:** SQLAlchemy 2.0 async with asyncpg
- **Database:** PostgreSQL
- **Auth:** JWT access + refresh tokens
- **File Storage:** Local /uploads/ directory
- **Password Hashing:** bcrypt (passlib)
- **Migrations:** Alembic
- **Validation:** Pydantic v2

### Directory Structure

```
backend/app/
├── main.py              # FastAPI app, CORS, router registration
├── config.py            # Settings (DB URL, secrets, upload dir)
├── database.py          # Async engine, session factory, get_db
├── models/models.py     # ALL 8 SQLAlchemy models
├── schemas/schemas.py   # ALL Pydantic schemas
├── api/
│   ├── auth.py          # POST login, GET me, POST logout
│   ├── admin_dashboard.py    # GET dashboard stats
│   ├── admin_jobs.py         # CRUD jobs
│   ├── admin_subsidiaries.py # CRUD subsidiaries + stats
│   ├── admin_categories.py   # CRUD categories
│   ├── admin_applications.py # List + update status
│   ├── public_jobs.py        # Public job listings
│   └── public_applications.py # Submit application + contact form
└── utils/seed.py        # Database seeding
```

### All 8 Database Models

| Model | Table | Key Fields | Relationships |
|---|---|---|---|
| User | users | id, email, password_hash, name, role, is_active | — |
| Subsidiary | subsidiaries | id, key, label, name, tagline, logo, hero_image, is_active, sort_order | → Stats, Jobs |
| SubsidiaryStat | subsidiary_stats | id, subsidiary_id, label, value, sort_order | → Subsidiary |
| Category | categories | id, name, is_active, sort_order | → Jobs |
| Job | jobs | id, job_id, title, company_name, location, remote, type, description, deadline, is_active | → Category, Subsidiary, Details, Applications |
| JobDetail | job_details | id, job_id, section, content, sort_order | → Job |
| Application | applications | id, job_id, first_name, last_name, email, phone, resume_path, cover_letter_path, cover_letter_text, certificates_path, status | → Job |
| ContactSubmission | contact_submissions | id, name, email, company, subsidiary, message, status | — |

### Existing API Endpoints (19 total)

| Method | Endpoint | Admin? | Status |
|---|---|---|---|
| POST | /api/auth/login | Both | ✅ |
| GET | /api/auth/me | Both | ✅ |
| POST | /api/auth/logout | Both | ✅ |
| GET | /api/admin/dashboard | Admin | ✅ |
| GET | /api/admin/jobs | Admin | ✅ |
| GET | /api/admin/jobs/{id} | Admin | ✅ |
| POST | /api/admin/jobs | Admin | ✅ |
| PUT | /api/admin/jobs/{id} | Admin | ✅ |
| DELETE | /api/admin/jobs/{id} | Admin | ✅ |
| GET | /api/admin/subsidiaries | Admin | ✅ |
| POST | /api/admin/subsidiaries | Admin | ✅ |
| PUT | /api/admin/subsidiaries/{id} | Admin | ✅ |
| DELETE | /api/admin/subsidiaries/{id} | Admin | ✅ |
| GET | /api/admin/categories | Admin | ✅ |
| POST | /api/admin/categories | Admin | ✅ |
| PUT | /api/admin/categories/{id} | Admin | ✅ |
| DELETE | /api/admin/categories/{id} | Admin | ✅ |
| GET | /api/admin/applications | Admin | ✅ |
| PUT | /api/admin/applications/{id} | Admin | ✅ (status) |
| GET | /api/public/jobs | Public | ✅ |
| GET | /api/public/jobs/{id} | Public | ✅ |
| POST | /api/public/applications | Public | ✅ |
| POST | /api/public/contacts | Public | ✅ |

### 🔴 MISSING: Backend Endpoints (11 needed)

| # | Method | Endpoint | Purpose |
|---|---|---|---|
| 1 | GET | /api/admin/contacts | List all contact submissions |
| 2 | GET | /api/admin/contacts/{id} | Get single submission |
| 3 | PUT | /api/admin/contacts/{id} | Update status (new→read→replied) |
| 4 | POST | /api/admin/contacts/{id}/reply | Send email reply |
| 5 | GET | /api/admin/news | List all news articles |
| 6 | GET | /api/admin/news/{id} | Get single article |
| 7 | POST | /api/admin/news | Create article |
| 8 | PUT | /api/admin/news/{id} | Update article |
| 9 | DELETE | /api/admin/news/{id} | Delete article |
| 10 | GET | /api/public/news | List published articles |
| 11 | GET | /api/public/news/{slug} | Get single by slug |

### MISSING: News Database Model

```python
class NewsArticle(Base):
    __tablename__ = "news_articles"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    excerpt = Column(Text, nullable=True)
    content = Column(Text, nullable=False)
    image = Column(String(500), nullable=True)
    author = Column(String(255), default="JOTOFA Group")
    category = Column(String(100), nullable=True)
    is_published = Column(Boolean, default=False)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
```

### MISSING: SMTP Email Utility

Functions needed:
- `send_email(to, subject, body_html) -> bool`
- `send_contact_reply(contact_id, reply_text) -> bool`
- `send_application_confirmation(application_id) -> bool`
- `send_status_change_notification(application_id) -> bool`
- `notify_admin_new_submission(type, data) -> bool`

---

## 💻 ADMIN PANEL

### Current State

| File | Status | Description |
|---|---|---|
| `App.tsx` | ✅ Done | React Router with protected routes, QueryClient |
| `api/client.ts` | ✅ Done | Full API client (auth, jobs, subsidiaries, categories, applications, dashboard) |
| `types/index.ts` | ✅ Done | All TypeScript interfaces |
| `components/Layout.tsx` | ✅ Done | Header + main content |
| `components/Sidebar.tsx` | ✅ Done | Collapsible nav, 5 items, Lucide icons |
| `components/Modal.tsx` | ✅ Done | Reusable (sm/md/lg/xl) |
| `components/StatCard.tsx` | ✅ Done | Dashboard stat card |
| `hooks/useAuth.ts` | ✅ Done | JWT auth context |
| `pages/Login.tsx` | ✅ Done | Email + password form |
| `pages/Dashboard.tsx` | ✅ Done | Stats cards, recent apps, quick actions |
| `pages/Jobs.tsx` | ✅ Done (~350 lines) | Full CRUD, search, filters, dynamic sections |
| `pages/Subsidiaries.tsx` | ✅ Done | CRUD with stats management |
| `pages/Categories.tsx` | ✅ Done | Simple CRUD |
| `pages/Applications.tsx` | ✅ Done | Table, status badges, status change |

### Current Sidebar

```
┌──────────────────┐
│  JG JOTOFA Group │
│     Admin Panel  │
├──────────────────┤
│  📊 Dashboard    │  ← Active
│  💼 Jobs         │
│  🏢 Subsidiaries │
│  🏷 Categories   │
│  📄 Applications │
├──────────────────┤
│  [◀ Collapse]    │
└──────────────────┘
```

### MISSING: Admin Pages

| Page | Dependencies | Priority | Features Needed |
|---|---|---|---|
| Contact Submissions | Backend contacts API | 🔴 High | List, view message, mark read/unread, CSV export |
| News/Blog Management | Backend news model + API | 🔴 High | CRUD, Tiptap editor, image upload, draft/auto-save, publish |

### Feature: CSV Export (ALL Admin Pages)

Every list page in the admin needs a **"Export CSV"** button:
- Applications page → export all applications with status, job title, date
- Contact Submissions (new) → export all messages with name, email, date, status
- Jobs page → export all jobs with details
- Subsidiaries page → export all subsidiaries

```typescript
// CSV export utility — simple, lightweight, no extra libraries
function exportToCSV(data: Record<string, any>[], filename: string) {
  const headers = Object.keys(data[0]);
  const rows = data.map(row => headers.map(h => JSON.stringify(row[h] ?? "")).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
```

**This replaces any "print" need** — CSV opens in Excel/Google Sheets and can be printed from there.

### Template Location & Source

| Detail | Value |
|---|---|
| **Source** | https://github.com/codewithbikesh/Tailwind-Admin-Templates.git |
| **Cloned to** | `/home/msaba/Desktop/Tailwind-Admin-Templates/` |
| **Technology** | Vite + React 18 + TypeScript + Tailwind CSS |
| **Color scheme** | Template uses #3C50E0 blue (will be recolored to JOTOFA navy #002040) |
| **License** | Open source (MIT) |
| **Contains** | Sidebar, Header, Dashboard, Charts (ApexCharts), Tables, Forms, Auth pages, Calendar, Profile, Settings |

### Integration Strategy

**What we KEEP from the template:**
```
├── layout/ → Sidebar + Header + Main shell (dark mode, user dropdown, notifications)
├── components/Charts/ → ApexCharts (ChartOne, ChartTwo, ChartThree)
├── components/Tables/ → TableOne, TableTwo, TableThree (styling only)
├── components/Forms/ → DatePicker, SelectGroup, MultiSelect
├── components/Breadcrumbs/ → Navigation breadcrumbs
└── components/Switchers/ → Toggle switches
```

**What we REMOVE (template demo pages not needed):**
```
├── pages/Calendar/        → Not needed
├── pages/Profile/         → Not needed (single admin user)
├── pages/Settings/        → Not needed
├── pages/UiElements/      → Demo only
├── pages/Chart/           → Redundant (Charts component covers it)
└── components/Maps/       → Not needed
```

**What we BUILD (JOTOFA-specific business pages):**
```
├── pages/Jobs/            → Port existing logic → template TableOne + FormElements
├── pages/Subsidiaries/    → Port existing logic → template table + form
├── pages/Categories/      → Port existing logic → template table
├── pages/Applications/    → Port existing logic → template table + badges
├── pages/Contacts/        → BUILD NEW: list + detail + reply modal
└── pages/News/            → BUILD NEW: CRUD with Tiptap rich text + draft/auto-save
```

**Design consistency:**
- Template colors (#3C50E0 blue) replaced with JOTOFA brand (#002040 navy, #c8a45c gold)
- Existing page LOGIC preserved (state management, API calls, form handling)
- Only UI shell changes to match template's component structure
- Unused template pages deleted to avoid confusion

---

## 🛒 UTEC E-COMMERCE (EXTERNAL — STAYS AS-IS)

### Architecture

```
Vue 3 SPA (8031) → Auth (8003) | Content (8004) | Products (8005) | Payment (8006) → Selcom
```

### Microservice: Auth (8003)
Login, verify, authenticate, token-refresh, user CRUD, profile picture, change email/phone, activate/deactivate, change password, audit trails

### Microservice: Content (8004)
About us, messages, customer delivery addresses, countries/regions/districts/wards/villages, config, currencies

### Microservice: Products (8005)
Product categories, sub-categories, brands by categories, brands, home categories, products, search

### Microservice: Payment (8006)
Payment methods, customer payment methods, payment categories, order payment, Selcom initiate/callback

### Sample Products
| Product | Category | Price |
|---|---|---|
| MOTOTRBO R2 Nylon Carry Case PNI502C | Radio Call Solutions | $82-$85 |
| MOTOTRBO Multi-Unit Charger Base PNI502C | Radio Call Solutions | $541-$550 |

### Critical Decision (D01)
> **UTEC stays on its server.** Main site UTEC page will be a brand landing page with "Visit Our Online Store" CTA. Optionally fetch featured products from their API.

---

## 📧 EMAIL SYSTEM (PLANNED)

### Current Problem
- Contact submissions → DB with NO notification
- Admin → NO way to view or reply
- Applicants → NO confirmation email
- Status changes → NO notification

### Service Options (Free / Open Source Only)

| Service | Free Tier | Pros | Cons |
|---|---|---|---|
| Brevo (Sendinblue) | 300 emails/day | Good deliverability, SMTP + API | Need to sign up |
| Normal email SMTP | Depends on provider | No signup needed (use existing) | May have sending limits |
| SendGrid | 100 emails/day | Well-known, good docs | Low free limit |
| Mailgun | 100 emails/day | Developer-friendly | Low free limit |

### What We Build Now vs Later

**Build NOW (Phase 1):**
- Admin page to VIEW all contact submissions (name, email, message, date, status)
- Mark as read/unread
- CSV export button for download

**Build LATER (when email is ready):**
- Reply to contact via email
- Application confirmation email
- Status change notification
- New submission alert to admin

### Email Types (For Future Reference)

| Type | Trigger | Recipient | Status |
|---|---|---|---|
| Contact Reply | Admin clicks reply | The visitor | ⏳ Later |
| Application Confirmation | Applicant submits | The applicant | ⏳ Later |
| Status Change | Admin changes status | The applicant | ⏳ Later |
| New Submission Alert | New submission | procurement@jotofagroup.co.tz | ⏳ Later |

---

## 🚀 SEO STRATEGY

> SEO is kept in mind throughout development, not treated as a separate "last phase." Every new page gets a unique title, meta description, and semantic HTML from day one.

### Architecture Challenge: News Content Structure

The current `news-detail.tsx` expects a very specific content format:
```typescript
// What the frontend needs (hardcoded generateArticleContent()):
{
  lead: string,              // Intro paragraph
  paragraphs: string[],      // Body paragraphs
  pullQuote: string,         // Highlighted quote
  pullQuoteAuthor: string,   // Quote attribution
  subheading1: string,       // Section header
  subheading2: string,       // Section header
  bulletList1: string[],     // Bullet items
  bulletList2: string[],     // Bullet items
}
```

But Tiptap (rich text editor) will produce raw HTML:
```html
<p>Intro paragraph...</p>
<h2>Section header</h2>
<p>Body text...</p>
<blockquote>Quote...</blockquote>
<ul><li>Item...</li></ul>
```

**Solution:** Store the article as HTML (from Tiptap) in the database backend.
The frontend `news-detail.tsx` will need to be refactored to:
- Remove the `generateArticleContent()` function and its hardcoded content map
- Render the HTML content directly using `dangerouslySetInnerHTML` or a React HTML parser
- Preserve the sidebar layout (related articles, tags, newsletter, social share)

This means: **backend stores HTML → API returns HTML → frontend renders HTML.**
No more structured content map.

### Current Audit

| Factor | Status | Impact |
|---|---|---|
| sitemap.xml | ❌ 404 | 🔴 Critical |
| Unique page titles | ❌ All same | 🔴 Critical |
| JSON-LD Schema | ❌ Missing | 🔴 Critical |
| Google Search Console | ❌ Not set up | 🔴 Critical |
| Google Business Profile | ❌ Not claimed | 🔴 Critical |
| robots.txt | ✅ OK | 🟢 Maintain |
| HTTPS | ✅ Enabled | 🟢 Maintain |
| Page Speed | ~600ms | 🟢 Good |
| Mobile | ✅ Responsive | 🟢 Good |

### Keyword Targets (Tanzania focus)

| Keyword | Target Page | Competition | Traffic |
|---|---|---|---|
| "JOTOFA" | Home | 🟢 None | Brand |
| "holding company Tanzania" | Home | 🟡 Medium | Medium |
| "ICT solutions Tanzania" | UTEC | 🟡 Medium | High |
| "cleaning services Tanzania" | Cleaning | 🔴 Hard | Very High |
| "security company Tanzania" | Security | 🟡 Medium | High |
| "logistics Dar es Salaam" | Courier | 🟡 Medium | High |
| "staffing agency Tanzania" | Staffing | 🟡 Medium | Medium |

---

## 📋 COMPLETE WORK INVENTORY

### 🔴 Phase 1: Backend APIs (DO FIRST)

**Why first:** Admin pages for Contacts and News won't work without data endpoints.
**Order within this phase:** Contacts API first (simpler) → News model + API (more complex)

```
[ ] Create admin_contacts.py — 4 endpoints (list, get, update status, reply)
[ ] Create NewsArticle model + migration
[ ] Create news schemas (create, update, response)
[ ] Create admin_news.py — 5 CRUD endpoints
[ ] Create public_news.py — 2 endpoints (list by slug, list paginated)
[ ] Create email utility (utils/email.py) — 4 send functions
[ ] Update config.py — SMTP settings
[ ] Register all routers in main.py
```

### 🔴 Phase 2: Admin Frontend (Template Upgrade)

**What we're doing:** Taking the existing admin page LOGIC and putting it into the template's UI shell.
**Template location:** `/home/msaba/Desktop/Tailwind-Admin-Templates/`
**Important:** Port logic, not rewrite — the existing admin pages WORK, they just need restyling.

```
[ ] Copy template files to admin/ directory
[ ] Install template dependencies (apexcharts, flatpickr, etc.)
[ ] Recolor template to JOTOFA brand (#002040, #c8a45c)
[ ] Replace logo with JOTOFA Group logo
[ ] Port Login (use template SignIn + existing authApi)
[ ] Port Dashboard (use template ECommerce + ChartOne/Two/Three)
[ ] Port Jobs (use template TableOne + FormElements)
[ ] Port Subsidiaries (use template table + form)
[ ] Port Categories (use template table)
[ ] Port Applications (use template table + badges)
[ ] BUILD NEW: Contact Submissions (list + detail + reply modal)
[ ] BUILD NEW: News/Blog Management (list + create/edit with image)
[ ] Update api/client.ts with new endpoints
[ ] Update types/index.ts with new interfaces
[ ] Wire all protected routes
[ ] Add CSV export utility (shared function)
[ ] Add "Export CSV" button to: Applications, Contacts, Jobs, Subsidiaries pages
```

### 🟡 Phase 3: Public Site Fixes

```
[ ] Convert hash routing → Next.js file routes (12 new pages)
[ ] Add unique metadata per page route (title, description, OG)
[ ] Generate sitemap.xml (app/sitemap.ts)
[ ] Generate robots.txt (app/robots.ts)
[ ] Change news to fetch from API
[ ] Add "Visit Our Online Store" to UTEC page
[ ] Add JSON-LD Organization schema to layout
[ ] Add canonical URLs
```

### 🟢 Phase 4: Launch & Growth

```
[ ] Google Business Profile — claim and verify
[ ] Google Search Console — set up, submit sitemap
[ ] Local directory submissions (~10 Tanzanian directories)
[ ] Content optimization for target keywords
[ ] Backlink outreach to Tanzanian business partners
[ ] Core Web Vitals monitoring
```

---

## 🧭 DECISIONS RECORD

| # | Decision | Rationale |
|---|---|---|
| D01 | UTEC e-commerce stays on separate server | Working system with Selcom; costly to rebuild |
| D02 | Main JOTOFA site = central hub for all brands | Each subsidiary gets own brand page |
| D03 | Use Tailwind Admin Template for admin | Saves 20% on layout; business pages still custom |
| D04 | Backend APIs first | Admin pages depend on data endpoints |
| D05 | SEO is ongoing consideration throughout | Keep in mind while building, not treated as separate phase |
| D06 | Email: recommend Brevo free tier | 300/day free; scales well |
| D07 | News needs full database model | Admin needs to manage content |
| D08 | Contact submissions need admin view + reply | Leads being lost without reply system |
| D09 | SPA hash routing is critical SEO blocker | Google can't index individual pages |
| D10 | Worklog reset from old project | Previous content was from different project |
| D11 | Admin at /admin path on main domain | No separate subdomain needed |
| D12 | Incremental implementation, not big bang | User wants careful, smart approach |
| D13 | Philosophy: simplicity, fast accessibility, clean code | Guide all technical decisions |
| D14 | Auto-save + draft system for news editor | Prevent data loss, allow partial work |
| D15 | Remove unused template demo pages (Calendar, Profile, Settings) | Keep only what we need; avoid confusion |

---

## ✅ DECISIONS FROM USER

| # | Topic | Decision | Details |
|---|---|---|---|
| A1 | **Email sending** | Wait on SMTP implementation | For now, build admin view of contact messages first. Email sending (replies, notifications) will be done later. |
| A2 | **Tiptap editor** | Yes, use Tiptap | Rich text with: bold, italic, headings, lists, links, **image upload** (inline images in articles). Draft/auto-save: save draft every 5-10 seconds to localStorage, explicit "Publish" to make live. |
| A3 | **UTEC products on main site** | Admin selects manually + "Visit Store" button | Build a selection UI in admin to pick which products to feature. "Visit Our Online Store" button always visible. Detail design when we reach UTEC page work. |
| A4 | **Contact messages** | Must be viewable in admin | Full list with read/unread status. Ability to see the full message. CSV export for internal use. |
| A5 | **User data / applications** | Downloadable as CSV | Every list in admin (applications, contacts, etc.) should have an "Export CSV" button. Easy to print or process in Excel. |
| A6 | **Philosophy confirmed** | Simplicity, fast accessibility, clean code | All technical decisions guided by these principles.
