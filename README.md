# AI Insurance Advisor

> India's first honest health insurance comparison platform — built like a real fintech startup MVP.

![AI Insurance Advisor](https://img.shields.io/badge/Next.js-14-black?logo=next.js) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwind-css)

---

## What is this?

An AI-powered health insurance comparison and advisory platform that:

- **Compares 15 real Indian health insurance policies** with realistic mock data
- **Runs a deterministic scoring engine** — no random AI outputs for recommendations
- **Surfaces hidden clauses** that traditional comparison sites ignore (room rent traps, co-pay shocks, maternity mirages)
- **Uses AI (Gemini) only to explain** — not to invent — policy information
- **Feels like a premium fintech product** (Stripe/Apple/Perplexity aesthetic)

---

## Architecture

```
User Profile (4-step form)
       ↓
Deterministic Scoring Engine (lib/scoring.ts)
  - Budget fit (20%)
  - Coverage adequacy (15%)
  - Claims reliability (20%)
  - Waiting period fit (15%)
  - Feature match (15%)
  - Network coverage (8%)
  - Profile match (7%)
       ↓
Ranked Results + Why/Why Not reasons
       ↓
Gemini AI explains in plain language (optional, degrades gracefully)
```

AI is **never** used to generate policy facts. It only explains the deterministic output.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 |
| Icons | Lucide React |
| AI | Google Gemini 1.5 Flash |
| Data | `data/policies.json` (15 mock policies) |
| Deployment | Vercel (zero config) |

---

## Project Structure

```
ai-insurance-advisor/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── profile/page.tsx            # 4-step user profile form
│   ├── recommendations/page.tsx    # AI recommendation results
│   ├── compare/page.tsx            # Side-by-side policy comparison
│   ├── api/
│   │   ├── recommend/route.ts      # Scoring engine API
│   │   └── explain/route.ts        # Gemini AI explanation API
│   ├── globals.css
│   └── layout.tsx
├── components/
│   └── recommendations/
│       └── PolicyExplainerModal.tsx  # AI explain modal
├── data/
│   └── policies.json               # 15 Indian health insurance policies
├── hooks/
│   └── useUserProfile.ts           # Profile state + localStorage
├── lib/
│   ├── types.ts                    # All TypeScript interfaces
│   ├── scoring.ts                  # Deterministic scoring engine
│   └── utils.ts                    # Helpers, formatters
└── ...config files
```

---

## Getting Started

### 1. Clone and install

```bash
git clone <your-repo>
cd ai-insurance-advisor
npm install
```

### 2. Set up environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Get a free Gemini API key at: https://aistudio.google.com/app/apikey

> **Note:** The app works fully without a Gemini key — AI explanations fall back to structured policy data.

### 3. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Build for production

```bash
npm run build
npm start
```

---

## Deploy to Vercel

```bash
npx vercel
```

Add `GEMINI_API_KEY` in Vercel's environment variables settings.

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, features, hidden clause examples |
| `/profile` | 4-step form: age/gender/family → budget/city → health → confirm |
| `/recommendations` | Ranked policy recommendations with scoring breakdown |
| `/compare` | Side-by-side comparison table for up to 3 policies |

---

## Scoring Engine

Located in `lib/scoring.ts`. Fully deterministic, zero AI involvement.

### Parameters scored (weights):
- **Budget fit** (20%) — Does the effective premium fit the user's annual budget?
- **Coverage adequacy** (15%) — Is the sum insured appropriate for the user's city and conditions?
- **Claims reliability** (20%) — CSR-based trust score (93%+ = 10/10, 84% = 1/10)
- **Waiting period fit** (15%) — Critical for users with pre-existing diseases
- **Feature match** (15%) — Maternity, mental health, restoration, co-pay, room rent
- **Network coverage** (8%) — Adjusted for city tier
- **Profile match** (7%) — Uses policy's own `score_modifiers` for demographic fit

### Recommendation levels:
- `highly_recommended` — Score ≥ 75
- `recommended` — Score ≥ 60
- `consider` — Score ≥ 45
- `not_recommended` — Score < 45

---

## Policy Dataset

15 real-world inspired Indian health insurance policies in `data/policies.json`:

| Insurer | Product | SI |
|---------|---------|-----|
| Star Health | Star Comprehensive | ₹5L |
| HDFC ERGO | Optima Restore | ₹5L |
| Niva Bupa | ReAssure 2.0 | ₹5L |
| ICICI Lombard | Health Shield Plus | ₹5L |
| Care Health | Care Supreme | ₹5L |
| Bajaj Allianz | Health Guard Gold | ₹5L |
| Aditya Birla | Activ Health Essential | ₹5L |
| Niva Bupa | Health Companion Select | ₹10L |
| Reliance Health | Health Gain | ₹3L |
| Tata AIG | MediCare Premier | ₹7.5L |
| Oriental Insurance | Happy Family Floater | ₹5L |
| ManipalCigna | ProHealth Prime Protect | ₹10L |
| New India Assurance | Mediclaim Policy 2012 | ₹5L |
| Go Digit | Health Care Plus | ₹5L |
| LIC | Arogya Rakshak | ₹5L |

Each policy includes `hidden_clauses` — the key differentiator of this platform.

---

## Key Design Decisions

### Why not let AI pick recommendations?
LLMs can hallucinate policy details. A user relying on hallucinated co-pay terms or waiting periods could make a bad insurance decision. Our scoring engine is deterministic and auditable.

### Why show "Why NOT recommended"?
Traditional comparison sites only show positive angles. Showing why policies are ruled out builds trust and helps users understand the tradeoffs.

### Why use Gemini only for explanations?
AI excels at simplifying and explaining complex terms in plain language. It doesn't need to make decisions — just communicate them clearly.

---

## Customisation

### Add more policies
Edit `data/policies.json` — follow the existing schema.

### Adjust scoring weights
Edit the `weights` object in `lib/scoring.ts`:
```typescript
const weights = {
  budget_fit: 20,          // Increase for more budget-sensitive ranking
  claims_reliability: 20,  // Increase for claim-safety-first ranking
  // ...
};
```

### Change AI model
In `app/api/explain/route.ts`, change:
```typescript
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
// to:
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
```

---

## Disclaimer

This is an educational demonstration MVP. All insurance data is mock/illustrative and not sourced from actual IRDAI filings. Not certified financial advice.
# Insurance_Analyser
