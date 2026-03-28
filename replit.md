# Workspace

## Overview

pnpm workspace monorepo using TypeScript. This is a complete **Modello 730** Italian tax return application for fiscal year 2025.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)
- **Frontend**: React + Vite + Tailwind + shadcn/ui
- **OCR**: Tesseract.js (Italian + English)

## Application Features

- **Document upload**: Drag-and-drop JPG/PNG/PDF upload with base64 storage
- **OCR processing**: Tesseract.js extracts amounts, dates, codice fiscale, keywords
- **Manual input + verification**: Compares OCR data vs user input, shows mismatch errors
- **Fiscal validation**: Italian 2025 tax rules — detrazioni (19%), deduzioni, IRPEF brackets
- **Hierarchical category system**: 11 macrocategories × 40+ subcategories; 3-step upload flow (macro → sub → upload)
- **Auto-classification**: `autoClassifyFromOcr()` uses keyword scoring to suggest the correct subcategory from OCR text
- **Category validation**: `validateDocumentCategory()` cross-checks document content vs selected category; severity ok/warning/error
- **Categories API**: `GET /api/categories`, `POST /api/categories/classify`, `POST /api/categories/validate-placement`
- **730 calculator**: IRPEF calculation (23%/35%/43%) with deductions
- **Document archive**: View/manage all uploaded documents
- **Tax summary**: Full riepilogo with per-category totals
- **PDF export**: Downloadable summary report
- **User profile**: Personal data and income settings
- **FAQ & Help**: Built-in guidance for Italian tax users

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/             # Express API server
│   │   └── src/
│   │       ├── lib/
│   │       │   ├── fiscal-rules.ts    # Italian 2025 IRPEF rules
│   │       │   └── ocr-service.ts     # Tesseract.js OCR
│   │       └── routes/
│   │           ├── documents.ts       # Document CRUD + OCR
│   │           ├── expenses.ts        # Expense CRUD + validation
│   │           ├── calculator.ts      # Tax summary + PDF export
│   │           └── user-profile.ts    # User profile
│   └── modello730/             # React + Vite frontend
│       └── src/
│           ├── pages/
│           │   ├── Dashboard.tsx
│           │   ├── Upload.tsx        # Drag-and-drop upload
│           │   ├── OcrVerify.tsx     # OCR vs manual comparison
│           │   ├── Expenses.tsx      # Expense list + validation
│           │   ├── Archive.tsx       # Document archive
│           │   ├── Summary.tsx       # Riepilogo 730
│           │   ├── Profile.tsx       # User profile
│           │   └── Faq.tsx           # FAQ & support
│           └── components/
│               └── layout/AppLayout.tsx
├── lib/
│   ├── api-spec/               # OpenAPI 3.1 spec
│   ├── api-client-react/       # Generated React Query hooks
│   ├── api-zod/                # Generated Zod schemas
│   └── db/
│       └── src/schema/
│           ├── documents.ts
│           ├── expenses.ts
│           └── user_profiles.ts
└── scripts/
```

## API Endpoints

All under `/api`:

- `GET/POST /documents` — list/upload documents
- `GET/PUT/DELETE /documents/:id` — get/update/delete document
- `POST /documents/:id/ocr` — run Tesseract OCR
- `GET/POST /expenses` — list/create expenses
- `GET/PUT/DELETE /expenses/:id` — manage expenses
- `POST /expenses/:id/validate` — fiscal validation
- `GET /calculator/summary` — full 730 tax summary
- `POST /calculator/export-pdf` — export summary
- `GET/PUT /user-profile` — user data

## Fiscal Rules (2025)

- Spese sanitarie: 19% detraibile, franchigia €129.11
- Mutuo prima casa: 19% detraibile, max €4000
- Assicurazioni vita: 19%, max €530
- Spese sportive figli: 19%, max €210
- Veterinarie: 19%, max €550, franchigia €129.11
- Contributi previdenziali: 100% deducibili
- IRPEF brackets: 23% ≤28k, 35% 28k-50k, 43% >50k

## Development

- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/modello730 run dev` — Frontend
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client
- `pnpm --filter @workspace/db run push` — push DB schema
