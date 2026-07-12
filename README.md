# Tasco Frontend

<p align="center">
  <img src="https://img.shields.io/badge/build-passing-brightgreen" alt="Build Status" />
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="License" />
  <img src="https://img.shields.io/badge/react-18.2.0-61DAFB?logo=react&logoColor=white" alt="React Version" />
  <img src="https://img.shields.io/badge/typescript-5.4-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/stellar-network-7D00FF?logo=stellar&logoColor=white" alt="Stellar" />
</p>

<p align="center">
  <strong>The client-facing web app for Tasco — a micro-escrow payment platform built on Stellar for freelancers and clients.</strong>
</p>

---

## Overview

**Tasco** lets clients fund short-term work with trust-minimized escrow and lets freelancers get paid the moment a task is approved — no invoices, no chasing payments, no platform lock-in on custody. Settlement happens on the **Stellar network**, using native **XLM** or **USDC**, with sub-cent fees and 3–5 second finality.

This repository is the **frontend** of Tasco: a React + TypeScript single-page application that talks to the Tasco backend (task/session state, notifications, off-chain metadata) and directly to the **Stellar network** (via Soroban smart contracts) for all money movement.

**Who it's for:**

- **Clients** — post a task, deposit funds into an escrow contract, review submitted work, and release payment (with an optional tip) when satisfied.
- **Freelancers** — connect a Stellar wallet, browse/accept tasks, mark work complete, and withdraw earnings as soon as a client releases funds.

The frontend never holds custody of funds. All escrow deposits, releases, and withdrawals are signed client-side by the user's connected wallet and submitted as Stellar transactions.

---

## Features

- **Task Creation Wizard** — a guided, multi-step flow for clients to define scope, price, currency, and deadline before funding escrow.
- **Escrow Deposit Flow** — deposit XLM or USDC into a Soroban escrow contract with real-time transaction status (building → signing → submitted → confirmed).
- **Task Completion Tracker** — visual status pipeline (`Open → In Progress → Submitted → Approved → Paid`) shared between client and freelancer views.
- **Payment Release with Tip Toggle** — clients release escrowed funds with one click, with an optional tip slider/toggle added on top of the base payment before the release transaction is built.
- **Freelancer Earnings Dashboard** — aggregated view of completed tasks, pending releases, lifetime earnings, and withdrawal history.
- **Multi-Task Project View** — clients managing several concurrent tasks get a Kanban/list view with filters by status, freelancer, and currency.
- **USDC / XLM Toggle** — every price, escrow, and payout is denominated in the user's chosen asset, with live conversion display.
- **Wallet Connection** — non-custodial auth and signing via **Stellar Wallets Kit** (Freighter, Albedo, xBull, Lobstr, Hardware wallets, and WalletConnect).
- **Transaction History** — a full, filterable ledger of deposits, releases, tips, and withdrawals, each linked to its Stellar Explorer entry.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | [React 18](https://react.dev/) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Wallet Integration | [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit) |
| Blockchain SDK | [Stellar JS SDK](https://github.com/stellar/js-stellar-sdk) (+ Soroban RPC client) |
| Build Tool | [Vite](https://vitejs.dev/) |
| State/Data Fetching | React Query |
| Testing | Vitest + React Testing Library |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["Client Browser"]
        UI["Tasco Frontend<br/>(React + TypeScript)"]
        Wallet["Stellar Wallets Kit<br/>(Freighter / Albedo / xBull / etc.)"]
    end

    subgraph Backend["Tasco Backend"]
        API["REST / GraphQL API"]
        DB["Off-chain DB<br/>(task metadata, users, notifications)"]
    end

    subgraph Stellar["Stellar Network"]
        Soroban["Soroban Escrow Contract"]
        Horizon["Horizon / RPC"]
        Ledger["Stellar Ledger<br/>(XLM / USDC settlement)"]
    end

    UI -- "task CRUD, auth, history" --> API
    API --> DB
    UI -- "sign tx request" --> Wallet
    Wallet -- "signed XDR" --> UI
    UI -- "submit tx" --> Horizon
    Horizon --> Soroban
    Soroban -- "deposit / release / withdraw" --> Ledger
    Soroban -. "tx status / events" .-> UI
```

**Flow summary:**
1. The frontend manages task lifecycle and UI state, calling the **backend** for non-monetary data (task descriptions, statuses, notifications).
2. When money needs to move (deposit, release, tip, withdrawal), the frontend builds a Stellar transaction, asks the connected wallet (via **Stellar Wallets Kit**) to sign it, then submits it directly to **Stellar Horizon/RPC**.
3. The **Soroban escrow contract** holds funds until release conditions are met, then settles on the Stellar ledger.

---

## Project Structure

```
tasco-frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── public/
├── .env.example
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

### `src/components`

Reusable, presentational and stateful UI building blocks, organized by domain.

| Component | Description |
|---|---|
| `TaskCard.tsx` | Compact summary card for a single task (title, price, status, counterpart) used in lists and dashboards. |
| `EscrowFlow.tsx` | Multi-step escrow deposit/release UI that orchestrates transaction building, signing, and confirmation. |
| `TipToggle.tsx` | Toggle + amount input for adding an optional tip to a release transaction. |
| `WalletConnector.tsx` | Wallet selection modal and connection status indicator, wrapping Stellar Wallets Kit. |
| `EarningsDashboard.tsx` | Freelancer earnings summary widgets (total earned, pending, this month). |
| `CurrencyToggle.tsx` | XLM/USDC switch used across pricing and payout displays. |
| `StatusPipeline.tsx` | Visual task-status stepper (Open → In Progress → Submitted → Approved → Paid). |
| `TransactionRow.tsx` | Single row in the transaction history table, linking out to Stellar Explorer. |
| `Modal.tsx`, `Button.tsx`, `Input.tsx`, `Badge.tsx` | Low-level shared UI primitives. |

### `src/pages`

Top-level route components, one per screen.

| Page | Description |
|---|---|
| `Home.tsx` | Marketing/landing screen with an overview of Tasco and a call-to-action to connect a wallet. |
| `Dashboard.tsx` | Role-aware dashboard (client project view or freelancer active-task view) after wallet connection. |
| `CreateTask.tsx` | Task creation wizard — scope, price, currency, deadline, and escrow funding. |
| `TaskDetail.tsx` | Full detail view of a single task: description, status pipeline, escrow info, release/tip controls, activity log. |
| `Profile.tsx` | User profile — connected wallet address, role, earnings/spending summary, transaction history. |

### `src/hooks`

Encapsulated, testable logic shared across components/pages.

| Hook | Description |
|---|---|
| `useWallet.ts` | Wraps Stellar Wallets Kit: connection state, public key, network, sign/disconnect actions. |
| `useTasks.ts` | Fetches/mutates task data from the backend (list, create, update status) via React Query. |
| `useEscrow.ts` | Builds, signs, and submits deposit/release/withdrawal transactions against the Soroban escrow contract. |
| `useTip.ts` | Manages tip amount state and merges it into the release transaction built by `useEscrow`. |

### `src/utils`

Pure helper functions with no React dependency.

| Utility | Description |
|---|---|
| `stellar.ts` | Stellar JS SDK helpers — XDR encoding/decoding, network passphrase resolution, asset construction. |
| `format.ts` | Currency, date, and address (truncated public key) formatting helpers. |
| `validation.ts` | Input validation schemas for task forms, amounts, and contract addresses. |
| `constants.ts` | Shared constants — supported assets, network configs, status enums. |

---

## Key Components

- **`TaskCard`** — Renders a task's title, counterpart, price (in the selected currency), and current status badge. Used in `Dashboard` list/grid views and search results. Clicking navigates to `TaskDetail`.
- **`EscrowFlow`** — The core money-movement component. Takes a task and an action (`deposit` | `release` | `withdraw`), builds the appropriate Soroban contract invocation via `useEscrow`, requests a signature through `WalletConnector`/`useWallet`, and renders live transaction status (building, awaiting signature, submitted, confirmed, failed).
- **`TipToggle`** — A switch that reveals an amount input (percentage or fixed) when enabled. Its value is read by `EscrowFlow` when constructing a release transaction, so the tip and base payment settle in a single transaction.
- **`WalletConnector`** — The entry point to Stellar Wallets Kit. Presents supported wallets, handles the connect/approve handshake, and surfaces the connected public key and network to the rest of the app via `useWallet`.
- **`EarningsDashboard`** — Freelancer-facing summary of lifetime earnings, pending releases, and recent payouts, with a breakdown by currency (XLM/USDC).

---

## Pages

- **`Home`** — Public landing page explaining Tasco, with a "Connect Wallet" call-to-action that routes into role detection (client vs. freelancer).
- **`Dashboard`** — The primary authenticated screen. Clients see a multi-task project view (Kanban/list with filters); freelancers see their active and available tasks plus a snapshot of the `EarningsDashboard`.
- **`CreateTask`** — Client-only wizard: task details → price & currency → deadline → review → fund escrow (`EscrowFlow` in `deposit` mode).
- **`TaskDetail`** — Full task view with description, `StatusPipeline`, escrow balance, and role-specific actions (freelancer: mark complete; client: review submission, release payment with `TipToggle`).
- **`Profile`** — Connected wallet info, role, aggregate stats, and full transaction history (`TransactionRow` list).

---

## Hooks

- **`useWallet`** — Source of truth for wallet connection state (`connected`, `publicKey`, `network`). Exposes `connect()`, `disconnect()`, and `signTransaction(xdr)`, delegating to Stellar Wallets Kit under the hood.
- **`useTasks`** — Data-fetching hook for task CRUD against the Tasco backend. Returns query/mutation objects (`tasks`, `createTask`, `updateTaskStatus`) built on React Query, with cache invalidation tied to task lifecycle events.
- **`useEscrow`** — Builds and submits Soroban contract calls for `deposit`, `release`, and `withdraw`. Handles transaction building via Stellar JS SDK, requests signing through `useWallet`, submits to Horizon/RPC, and polls for confirmation.
- **`useTip`** — Local state for tip amount/type (percentage vs. fixed), with a `computeTotal(baseAmount)` helper consumed by `useEscrow` when constructing a release transaction.

---

## Wallet Connection

Tasco is **non-custodial** — the frontend never has access to private keys. Wallet connection and transaction signing are handled entirely through **Stellar Wallets Kit**:

1. `WalletConnector` opens a modal listing supported wallets (Freighter, Albedo, xBull, Lobstr, Rabet, hardware wallets via Ledger, and WalletConnect for mobile).
2. On selection, Stellar Wallets Kit requests connection approval from the wallet extension/app.
3. Once approved, the wallet's public key and active network are stored in app state via `useWallet` and persisted for the session.
4. Any action requiring a signature (escrow deposit, release, withdrawal) builds an unsigned transaction (XDR), passes it to Stellar Wallets Kit for signing in the user's wallet, and receives back a signed XDR for submission to Horizon/RPC.
5. The connected network (`VITE_STELLAR_NETWORK`) must match the wallet's active network — mismatches are surfaced as a blocking warning before any transaction is built.

```ts
// Example: requesting a signature via useWallet
const { publicKey, signTransaction } = useWallet();
const signedXdr = await signTransaction(unsignedXdr);
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure the following:

| Variable | Description | Example |
|---|---|---|
| `VITE_STELLAR_NETWORK` | Stellar network to connect to (`testnet` or `public`). Must match the connected wallet's active network. | `testnet` |
| `VITE_BACKEND_URL` | Base URL of the Tasco backend API used for task/user/notification data. | `https://api.tasco.app` |
| `VITE_CONTRACT_ADDRESS` | Deployed address of the Soroban escrow contract for the selected network. | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` |

> All variables are prefixed with `VITE_` so Vite exposes them to client-side code. Never put secrets here — this file is bundled into the public client build.

---

## Available Scripts

```bash
npm run dev       # Start the Vite dev server with hot module reload
npm run build     # Type-check and produce a production build in dist/
npm run preview   # Serve the production build locally for a final check
npm run lint      # Run ESLint across the codebase
npm run test      # Run the Vitest test suite
```

---

## Quick Start

**Prerequisites:** Node.js ≥ 18, npm ≥ 9, and a Stellar wallet extension (e.g. [Freighter](https://www.freighter.app/)) installed in your browser for testing.

```bash
# 1. Clone the repository
git clone https://github.com/tasco/tasco-frontend.git
cd tasco-frontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# then edit .env with your VITE_STELLAR_NETWORK, VITE_BACKEND_URL, VITE_CONTRACT_ADDRESS

# 4. Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173` by default. Connect a wallet set to the same network as `VITE_STELLAR_NETWORK` to begin testing task creation and escrow flows.

---

## Staging Environment

- **Staging URL:** `https://staging.tasco.app`
- Staging runs against the **Stellar Testnet** with a dedicated backend and test escrow contract, so it is safe to create tasks and move funds using testnet lumens/test USDC.
- Deployments to staging are triggered automatically on merge to `main`; production deployments require a manual promotion step after staging verification.
- Use [Friendbot](https://developers.stellar.org/docs/tools/developer-tools#friendbot) to fund a testnet wallet before testing deposit/release flows on staging.

---

## Security Features

- **Wallet-based authentication** — identity is derived from the connected Stellar public key; there are no passwords, and no private key ever leaves the user's wallet.
- **Input validation** — all task, amount, and address fields are validated client-side (via `utils/validation.ts`) before being submitted to the backend or used to build a transaction.
- **Contract address verification** — the escrow contract address (`VITE_CONTRACT_ADDRESS`) is checked against the expected network's known deployment before any transaction is built, preventing accidental interaction with an unverified or malicious contract.
- **Network mismatch protection** — transactions are blocked with a warning if the connected wallet's active network differs from `VITE_STELLAR_NETWORK`.
- **Explicit signing** — every fund-moving action requires an explicit, itemized signature request in the user's wallet; the frontend never auto-signs or batches unrelated actions.

---

## Testing

Tasco uses **Vitest** and **React Testing Library** for component and integration tests.

```bash
# Run the full test suite
npm run test

# Run tests in watch mode
npm run test -- --watch

# Run a single test file
npm run test -- src/components/EscrowFlow.test.tsx

# Generate a coverage report
npm run test -- --coverage
```

- **Component tests** cover rendering and interaction logic for components like `TaskCard`, `TipToggle`, and `StatusPipeline` in isolation.
- **Integration tests** exercise full flows (e.g., connecting a mock wallet → creating a task → depositing escrow) using mocked Stellar SDK and backend responses.
- Wallet and network calls are mocked in tests — no real testnet transactions are submitted during CI.

---

## Contributing

1. Fork the repo and create a feature branch: `git checkout -b feat/your-feature`.
2. Run `npm install` and `npm run dev` to verify your environment is working.
3. Make your changes, keeping components/hooks/utils in their existing structure.
4. Run `npm run lint` and `npm run test` before opening a PR — both must pass.
5. Write a clear PR description covering **what** changed and **why**.
6. Open the PR against `main` and request review.

---

## Roadmap

- [ ] Multi-milestone escrow (split payments across task milestones)
- [ ] In-app dispute resolution flow
- [ ] Recurring/retainer task support
- [ ] Mobile-optimized PWA build
- [ ] Support for additional Stellar-based stablecoins beyond USDC
- [ ] On-chain reputation/rating system for freelancers and clients
- [ ] Notification center with push/email integration
- [ ] Multi-language (i18n) support

---

## License

Released under the [MIT License](LICENSE).
