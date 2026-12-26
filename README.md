# BizFlow AI — Full-Stack MVP

Multi-business, AI-assisted business operations and order management platform with strict tenant isolation, transactional stock safety, admin-governed shared Groq AI, and an ultra-clean layered white UI.

## Key Architecture Decisions
- **Dynamic Multi-Business Onboarding**: No hardcoded 3 sellers. Any seller can sign up, create their business, pick a category template (`Clothing`, `Food`, `Grocery`, `Electronics`, or `Custom`), and start immediately.
- **Shared Groq AI (Backend-Only)**: Single backend Groq API key configured in `.env` or via the **Admin AI Control** panel. Raw keys are never exposed to the frontend. AI starts **DISABLED** until configured and enabled globally by System Admin, and every toggle/key update writes an **audit log**.
- **WhatsApp Live Webhook = OFF by Default**: Live webhooks are gated behind `WHATSAPP_LIVE_ENABLED = false`. Sellers and Admins see clear `DISABLED` / `SIMULATED` / `TEST` / `LIVE` badges.
- **Order & Stock Safety**: AI only proposes structured drafts; backend + DB validate prices and stock; drafts never deduct stock; inventory commits atomically on seller approval (`CUSTOMER_CONFIRMED -> CONFIRMED`) and restocks if a committed order is cancelled.

---

## Project Structure

```text
.
├── backend/
│   ├── app/
│   │   ├── main.py                # Thin FastAPI entrypoint
│   │   ├── core/                  # config, database, security, dependencies
│   │   ├── models/                # 1 file per entity (business, user, product, inventory, customer, order, conversation, integration, trust, audit)
│   │   ├── schemas/               # Matching Pydantic request/response schemas
│   │   ├── api/                   # 12 domain routers (auth, businesses, products, inventory, customers, orders, conversations, invoices, analytics, admin, webhooks, security_reports)
│   │   ├── services/              # auth, order, inventory, invoice (ReportLab), audit, admin services
│   │   ├── ai/                    # groq_agent, prompts, validator
│   │   └── integrations/          # whatsapp_adapter (OFF by default)
│   ├── tests/                     # Pytest suite (auth, tenant isolation, orders & inventory)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/            # Button, Modal, Drawer, DataTable, StatusBadge, ModeBadge, EmptyState, Skeleton, Toast
│   │   │   ├── layout/            # Sidebar, Topbar, SellerLayout, AdminLayout, RoleGuard
│   │   │   └── ai/                # DraftProposalCard, ChatBubble, AiDisabledBanner
│   │   ├── pages/
│   │   │   ├── public/            # LandingPage
│   │   │   ├── auth/              # UserLoginPage, RegisterPage, AdminLoginPage, OnboardingPage
│   │   │   ├── seller/            # Dashboard, Products, Inventory, Customers, Orders, Conversations, Invoices, Analytics, Settings, SecurityReport
│   │   │   └── admin/             # AdminDashboard, Businesses, AiControl, WhatsAppMappings, SellerVerification, SecurityReportsAdmin, AuditLogs
│   │   ├── services/              # apiClient + domain API clients + mockData
│   │   ├── hooks/                 # useAuth, useRole, useBusinessContext, useToast
│   │   └── utils/                 # formatters, statusColors, rolePermissions, constants
│   └── package.json
├── database/
│   ├── migrations/001_initial_schema.sql
│   └── seed_data/seed.py
├── .env.example
└── .gitignore
```

---

## Local Setup & Run Commands

### 1. Backend (FastAPI)

```powershell
# From repository root
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Optional: copy .env.example to backend\.env and customize
copy ..\.env.example .env

# Run API server (SQLite DB + default System Admin auto-initialize on startup)
uvicorn app.main:app --reload --port 8000
```

- API Docs (Swagger): `http://localhost:8000/docs`
- Default Local System Admin (Portal at `/admin/login`):
  - **Email**: `admin@bizflow.ai`
  - **Password**: `Admin@123456`

### 2. Frontend (React + Vite + Tailwind + Framer Motion)

```powershell
# From repository root (in a second terminal)
cd frontend
npm install
npm run dev
```

- Web App: `http://localhost:5173`
- Landing Page: `/`
- Seller Portal: `/login` and `/register` → `/onboarding` → `/app/dashboard`
- Admin Portal: `/admin/login` → `/admin/dashboard`

### 3. Run Backend Pytest Suite

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pytest -v
```
