# PawBridge — Pet Adoption Listing Portal

A polished, responsive **Pet Adoption Listing Portal** built with semantic HTML5, modern CSS3, and modular vanilla JavaScript (ES6+). Designed as a clean, placement-ready portfolio project showcasing complete CRUD workflows, multi-facet filtering, guided adoption applications, real-time status tracking, coordinator review tools, and analytics visualizations — with **zero external runtime dependencies** and **100% offline support**.

---

## Key Features

### 1. Browse & Multi-Facet Filter Listings (`Adopt`)
- Instant keyword search across pet name, breed, species, city, coat color, shelter name, and temperament traits.
- Species quick-filter pills (`All Pets`, `Dogs`, `Cats`, `Rabbits`, `Birds`) plus a `Saved Only` shortlist toggle.
- Sidebar filter panel with city/location, age group (`Baby`, `Young`, `Adult`, `Senior`), gender (`Male`, `Female`, `Bonded Pair`), size, availability status, max adoption fee slider (`₹0`–`₹5,000+`), and compatibility checkboxes (`Vaccinated`, `Spayed / Neutered`, `Good with Kids`, `Good with Other Pets`, `House Trained`).
- Active removable filter chips, sorting (newest, age, fee, name), empty state handling, and saved favorites persisted in `localStorage`.
- Rich **Pet Profile Modal** with health checklist badges, full rescue story, shelter contact card, shareable deep link (`#pet=<id>`), and similar pets recommendations.

### 2. Publish & Edit Pet Profiles (`Publish Pet`)
- Structured 4-section publishing studio with real-time validation and clear inline errors.
- **Drag-and-drop photo uploader** with client-side HTML5 Canvas image compression (automatically resizes & converts to compact JPEG data URL for persistent storage), image URL option, and built-in studio sample portraits.
- Sticky **Live Card Preview** mirroring every edit in real time + dynamic publishing checklist.
- Full edit flow accessible directly from the Shelter Desk.

### 3. Guided Adoption Requests (`Apply to Adopt`)
- Clean 2-step wizard (`Your Info & Home` → `Experience & Story`).
- Duplicate active application protection per `(petId, email)`.
- Auto-generated unique Tracking IDs (`PAW-2026-XXXX`).
- Instant confirmation receipt with one-click ID copy and direct jump to the live request tracker.

### 4. Real-Time Request Status Tracker (`Track Request`)
- Lookup by Tracking ID (e.g., `PAW-2026-1042`) or Applicant Email, plus clickable sample chips for instant demos.
- **5-stage visual progress stepper**: `Submitted` → `Under Review` → `Meet & Greet` → `Approved` → `Adopted` (plus `Rejected` / `Withdrawn` closed states).
- Scheduled Meet & Greet banner, timestamped **Activity Timeline** (applicant & coordinator notes), follow-up note submission, and request withdrawal flow.

### 5. Shelter Desk & Analytics (`Shelter Desk`)
- **4 Live KPI Cards** (Total Listings, Active Requests, Happy Adoptions, Approval Rate).
- **Custom Inline SVG Charts**: Request Funnel horizontal bar chart and Listings by Species donut chart.
- Review incoming applications, schedule Meet & Greet dates, post coordinator notes, and advance statuses — **automatically synchronizing pet availability** (`Meet & Greet`/`Approved` → `Pending`; `Adopted` → `Adopted`; `Rejected`/`Withdrawn` → back to `Available` when no other active match exists).
- Manage listings table (search, filter, inline status dropdown, Edit, Delete with custom confirm modal).
- **Data & Backup**: Export JSON snapshot, export Excel-ready CSV report, import JSON backup, and reset demo seed data.

---

## Project Structure

```text
PetAdoption/
├── index.html          # Semantic SPA shell, 4 views, accessible modals & toasts
├── styles.css          # Design tokens, responsive CSS Grid/Flexbox layout, stepper & charts
├── js/
│   ├── data.js         # Seeded pet listings, sample requests, workflow constants
│   ├── utils.js        # XSS escaping, INR/date formatting, image compression, CSV/toast helpers
│   ├── store.js        # LocalStorage repository layer (CRUD, workflow sync, backup/restore)
│   ├── renderers.js    # Pure UI template builders (cards, detail modal, tracker, SVG charts)
│   └── app.js          # Controller (routing, filtering, wizard, tracker, shelter desk)
├── assets/
│   └── images/         # Local high-resolution editorial pet photographs
└── README.md
```

---

## How to Run Locally

Because PawBridge uses ordered classic scripts and local image assets, it runs cleanly **without installing Node.js, Python, or any bundler**:

1. **Direct Open**: Double-click `index.html` to launch it directly in Chrome, Edge, or Firefox.
2. **Optional Local Server**: Open the folder in VS Code and click **Go Live** (Live Server extension), or run:
   ```bash
   npx serve .
   # or
   python -m http.server 8000
   ```
3. **Free Deployment**: Push the `PetAdoption/` folder to GitHub and enable **Settings → Pages → Deploy from branch** for a live portfolio link.

---

## Sample Tracking IDs to Test

| Tracking ID | Pet | Current Stage |
| --- | --- | --- |
| `PAW-2026-1043` | Simba (Corgi) | `Submitted` |
| `PAW-2026-1041` | Daisy (Beagle) | `Under Review` |
| `PAW-2026-1042` | Milo (Ginger Tabby) | `Meet & Greet` |
| `PAW-2026-1039` | Coco (Chocolate Lab) | `Approved` |
| `PAW-2026-1035` | Bruno & Pepper (Pair) | `Adopted` |

---

## Engineering Highlights (For Interviews)

- **Repository Pattern (`store.js`)**: UI controllers never touch `localStorage` directly — swapping the storage layer for a REST API requires changes in only one file.
- **XSS Prevention**: Every user-supplied field (names, notes, stories, URLs) passes through `PawUtils.escapeHtml()` and `sanitizeImageUrl()` before rendering.
- **Zero-CORS Portability**: Structured with scoped IIFE modules on `window` rather than ES imports so it opens identically via `file://` and `https://`.
- **Workflow State Integrity**: Transitioning an adoption request updates its audit history **and** reconciles the parent pet's availability status atomically.
- **Client-Side Media Optimization**: Uploaded images are downscaled and compressed on a `<canvas>` before persistence so uploads remain fast and stay well within `localStorage` limits.

### Planned Full-Stack Upgrade Path (REST + SQL)

- `GET /api/pets?species=&city=&age=&maxFee=&sort=` — Paginated multi-facet listing query
- `POST /api/pets` / `PATCH /api/pets/:id` / `DELETE /api/pets/:id` — Shelter listing CRUD with JWT auth
- `POST /api/requests` — Submit adoption request & trigger email confirmation with Tracking ID
- `GET /api/requests/track?query=` — Public status lookup returning sanitized timeline milestones
- `PATCH /api/requests/:id/status` — Coordinator status transition inside a DB transaction updating `pets.status` and inserting into `request_events`
