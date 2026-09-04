# 🏦 The Brooks Bank (BMS) — Multi-Institution Core Banking & Interbank Settlement System

[![React](https://img.shields.io/badge/React-18.3-blue.svg?logo=react&logoColor=white)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-5.3-purple.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Material--UI](https://img.shields.io/badge/MUI-5.15-007FFF.svg?logo=mui&logoColor=white)](https://mui.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Auth-orange.svg?logo=firebase&logoColor=white)](https://firebase.google.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12.0-black.svg?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A decentralized, multi-institution digital banking simulation demonstrating distributed core ledger operations, encrypted interbank settlements, real-time transaction processing, and rigorous Firestore security rules.

---

## 📌 Distributed Multi-Bank Architecture

```mermaid
flowchart TB
    subgraph ClientA ["Alpha Bank Client UI (Port 5173)"]
        UA[Retail & Corporate Customers]
        AA[Alpha Bank Teller Portal]
    end

    subgraph ClientB ["Beta Bank Client UI (Port 5174)"]
        UB[Retail & Corporate Customers]
        AB[Beta Bank Teller Portal]
    end

    subgraph DB_A ["Alpha Bank Private Cloud"]
        A_Auth[Firebase Auth]
        A_FS[(Alpha Private Firestore Ledger)]
    end

    subgraph DB_B ["Beta Bank Private Cloud"]
        B_Auth[Firebase Auth]
        B_FS[(Beta Private Firestore Ledger)]
    end

    subgraph Interbank ["Central Interbank Settlement Hub (bms-hub)"]
        Hub_Auth[Hub Service Auth]
        Hub_FS[(Settlement Ledger & Clearing House)]
    end

    UA & AA --> A_Auth & A_FS
    UB & AB --> B_Auth & B_FS

    A_FS <-->|Signed Settlement Vouchers| Hub_FS
    B_FS <-->|Signed Settlement Vouchers| Hub_FS
```

---

## ✨ Key Capabilities

- **Isolated Tenant Ledgers**: Independent Firestore databases for each participating bank (`bms-bank-a`, `bms-bank-b`) ensuring zero cross-tenant ledger leakage.
- **Interbank Clearing & Settlement Hub**: A central hub mimicking ISO 20022 / ACH clearing houses with atomic two-phase commit vouchers.
- **Enterprise UI with MUI & Framer Motion**:
  - Animated financial dashboards with real-time balance metrics (`react-countup`).
  - High-throughput transactions data grid (`@mui/x-data-grid`).
  - Reactive notifications and toasts (`react-hot-toast`).
- **Strict Cryptographic & Security Rules**: Granular security rules configured in `firestore.rules`, `firestore.rules.hub`, and `firestore.rules.private` preventing unverified transactions.
- **Form Validation & Type Safety**: Robust schema validation powered by `zod` and `react-hook-form`.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+**
- **npm** or **yarn**

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/NithinReddy22/the-brooks-bank.git
cd the-brooks-bank
npm install
```

### 2. Environment Configuration

Refer to [SETUP.md](SETUP.md) for complete instructions on creating the Firebase instances (`bms-bank-a`, `bms-bank-b`, and `bms-hub`).

Create `.env.local` with your credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Launch Development Servers

```bash
# Run Alpha Bank portal on port 5173
npm run dev:banka

# Run Beta Bank portal on port 5174
npm run dev:bankb
```

---

## 📂 Project Structure

```
the-brooks-bank/
├── src/
│   ├── components/      # Transaction cards, navigation, modals, stat widgets
│   ├── pages/           # Dashboard, Transfer, Accounts, Audit logs
│   ├── services/        # Firebase Firestore queries and settlement logic
│   └── utils/           # Currency formatters, cryptographic helpers
├── server/              # Node.js settlement server scripts
├── firestore.rules      # Production Firestore security rules
├── firestore.rules.hub  # Interbank clearing house security rules
├── SETUP.md             # End-to-end Firebase provision walkthrough
├── FIRESTORE_RULES.md   # Security architecture documentation
└── README.md            # Technical overview
```

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
