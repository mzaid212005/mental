# VTU Topic 43: Mental Health Awareness and Helpline Directory App
> **Unified Mental Health Awareness & Crisis Support Platform**

A production-ready, full-stack, privacy-first web application designed for Visvesvaraya Technological University (VTU) Topic 43. The platform addresses acute university student psychological distress, academic burnout, and psychiatric crises with zero required authentication, one-tap emergency calling, and 100% offline capability.

---

## 1. System Architecture

```mermaid
flowchart TD
    User["Student / Youth User (Zero Auth)"] --> UI["Next.js App Router (PWA)"]
    
    subgraph ClientLayer["Frontend & Client-Side PWA"]
        UI --> QuickExit["Persistent Quick Exit (Esc 2x Hard Redirect)"]
        UI --> DirView["Emergency Helpline Directory (Cards / Table)"]
        UI --> ClinicalAssess["PHQ-9 & GAD-7 Clinical Screener"]
        UI --> SomaticTools["Interactive Coping Hub (Breathing, 5-4-3-2-1, Journal)"]
        UI --> PsychoEdu["Myth vs Fact 3D Cards & Recovery Reads"]
        UI --> OfflineCache["IndexedDB Cache (vtu_mental_health_cache)"]
        UI --> CryptoStore["Web Crypto API (AES-GCM 256-bit Journal Encryption)"]
    end

    subgraph RiskEscalation["Clinical Safety Engine"]
        ClinicalAssess --> ScoringEngine["Score Evaluator (PHQ-9 & GAD-7)"]
        ScoringEngine -->|Q9 > 0 or Severe >= 15| CrisisModal["Urgent Non-Dismissible Crisis Interceptor"]
        CrisisModal --> DirectDial["1-Tap Dialing: Tele-MANAS 14416 / KIRAN / NIMHANS"]
    end

    subgraph ServerLayer["Backend & RESTful APIs"]
        UI --> API_Helplines["/api/helplines (GET, POST)"]
        UI --> API_SingleHelpline["/api/helplines/[id] (GET, PUT, PATCH, DELETE)"]
        UI --> API_AssessScore["/api/assessments/score (POST)"]
        UI --> API_Articles["/api/articles & /api/myths (GET)"]
        UI --> API_Seed["/api/seed (POST)"]
        
        API_Helplines --> Prisma["Prisma ORM"]
        API_SingleHelpline --> Prisma
        API_AssessScore --> Prisma
        API_Articles --> Prisma
        API_Seed --> Prisma
    end

    subgraph DataLayer["Storage Engines"]
        Prisma --> PostgreSQL[("Managed PostgreSQL Database")]
        OfflineCache -.-> FallbackBundle[("Bundled 11+ Verified Helpline Records")]
    end
```

---

## 2. Core Modules Implemented

### Module A: Emergency Helpline Directory (Public & Offline Ready)
- **Verified Directory**: Pre-seeded with 11+ authenticated national and Karnataka regional helplines (Tele-MANAS, KIRAN, NIMHANS, Vandrevala, SAHAI, iCALL, Sneha India, AASRA, Childline 1098).
- **Direct 1-Tap Dialing**: Every helpline provides native `tel:` buttons and clipboard copy utilities.
- **Search & Multi-Dimensional Filtering**: Real-time filtering by concern (Crisis & Suicide, Depression, Student & Youth, Substance Abuse), region/scope (National, Karnataka), language (Kannada, Hindi, English, etc.), 24/7 status, and toll-free availability.
- **Offline PWA & IndexedDB Caching**: Stores verified directory records locally via `src/lib/offline-storage.ts` and `public/sw.js`. The directory works even with zero cellular or Wi-Fi connectivity.
- **Quick Exit Panic Button**: A floating panic button on every screen that instantly redirects to Google and purges transient form state. Supports an emergency double-press of the <kbd>Esc</kbd> key.

### Module B: Clinical Self-Assessment & Risk Escalation
- **Validated Questionnaires**:
  - **PHQ-9** (Patient Health Questionnaire - 9) for depression severity (0 to 27 scale).
  - **GAD-7** (Generalized Anxiety Disorder - 7) for anxiety severity (0 to 21 scale).
- **Dynamic Severity Tiers**: Minimal, Mild, Moderate, Moderately Severe, and Severe.
- **Crisis Interceptor**: If self-harm risk is flagged (PHQ-9 Question 9 > 0) or the overall score is severe (≥ 15), the system immediately displays a non-dismissible **Crisis Intervention Modal** with direct 1-tap call buttons for Tele-MANAS (14416), KIRAN (1800-599-0019), and NIMHANS (080-46110007).
- **Statutory Medical Disclaimer**: Prominent banners affirming that the screening tool is for educational awareness and does not replace psychiatric examination.

### Module C: Interactive Coping & Self-Help Hub
- **Guided Box Breathing (4-4-4-4)**: Smooth SVG/Framer Motion expanding/contracting sphere with 4s Inhale, 4s Hold, 4s Exhale, 4s Hold cadence, live countdown, cycle counter, and Web Audio API synthesized calming acoustic cues. Also supports 4-7-8 and 5-5 coherence modes.
- **5-4-3-2-1 Grounding Technique**: Interactive 5-step panic de-escalation wizard walking users through sight, touch, sound, smell, and taste to ground autonomic arousal.
- **Encrypted Daily Mood & Wellness Journal**: Emoji mood selector, energy slider, stress trigger tags, and optional notes encrypted client-side using the Web Crypto API (`AES-GCM` 256-bit) with user-selected passphrases.

### Module D: Psychoeducation & Stigma-Reduction
- **3D Myth vs. Fact Flip Cards**: Interactive cards debunking common youth misconceptions regarding suicide discussion, psychotherapy, psychiatric medication, and engineering burnout.
- **Curated Resource Hub**: Evidence-based guides tailored to VTU students, including exam burnout protocols, hostel sleep hygiene, therapy costs/confidentiality in India, and supporting friends in crisis.

### Module E: Administrative Directory CMS
- **Interactive Dashboard (`/admin`)**: Create, read, update, delete (CRUD), toggle 24/7 availability, and verify emergency listings.
- **Automated Seeding (`prisma/seed.ts`)**: Pre-populates realistic data.

---

## 3. Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom soothing color tokens & glassmorphism
- **Micro-Interactions & Animation**: Framer Motion
- **Icons**: Lucide Icons
- **Database & ORM**: Prisma ORM with PostgreSQL
- **State & Offline Storage**: IndexedDB Web API & Web Crypto API (`AES-GCM`)
- **Testing**: Jest, React Testing Library, ts-jest, jest-environment-jsdom

---

## 4. Getting Started

### Prerequisites
- Node.js (v18.x, v20.x, or v22.x)
- npm (v9+ or v11+)
- A PostgreSQL database (for example, Neon or Supabase)

### Installation & Database Setup
```bash
# 1. Install dependencies
npm install

# 2. Configure DATABASE_URL and DIRECT_URL in .env with your PostgreSQL connection strings

# 3. Push the Prisma schema to the database
npm run prisma:push

# 4. Seed database with verified helplines and resources
npm run prisma:seed
```

### Running the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running the Test Suite
```bash
npm test
```
Runs 17 unit and integration tests across scoring algorithms, offline caches, and component interactions.

### Building for Production
```bash
npm run build
npm start
```

### Deploying to Vercel
1. Push this repository to GitHub and import it into Vercel as a Next.js project.
2. Create a managed PostgreSQL database and add these environment variables in **Vercel → Project → Settings → Environment Variables**:
   - `DATABASE_URL`: the PostgreSQL connection string for the application (use the pooled URL if your provider offers one).
   - `DIRECT_URL`: a direct, unpooled PostgreSQL connection string used by Prisma for schema operations. If your provider does not pool connections, the same URL can be used for both variables.
   - `SESSION_SECRET`: a private random secret used to sign sessions. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` and use the same value in every deployment environment.
   - `GOOGLE_SECURITY_API_KEY` (optional): enables Google security/reCAPTCHA verification.
3. Before the first deployment, apply the schema and seed the database using those database credentials:
   ```bash
   npm run prisma:push
   npm run prisma:seed
   ```
4. Vercel detects Next.js and uses `npm run build`. Prisma Client is generated during dependency installation.

Do not use a local SQLite file or commit `.env` files for a Vercel deployment. Vercel functions do not provide persistent local storage; use a managed PostgreSQL database and configure secrets in Vercel.

---

## 5. API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/api/helplines` | `GET` | Query helplines with search, category, scope, language, and 24/7 filters |
| `/api/helplines` | `POST` | Create a new verified helpline entry |
| `/api/helplines/[id]` | `GET` | Retrieve single helpline details |
| `/api/helplines/[id]` | `PUT` | Update helpline details |
| `/api/helplines/[id]` | `PATCH` | Quick toggle for availability or verification status |
| `/api/helplines/[id]` | `DELETE` | Remove helpline from directory |
| `/api/assessments/score` | `POST` | Calculate PHQ-9 / GAD-7 scores with crisis escalation triggers |
| `/api/articles` | `GET` | Fetch curated psychoeducational recovery articles |
| `/api/myths` | `GET` | Fetch interactive myth-buster cards |
| `/api/seed` | `POST` | Reseed or verify initial database records |
