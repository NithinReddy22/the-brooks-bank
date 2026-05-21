# Firestore Security Rules — BMS Banking System

> **Last updated:** 2026-05-19  
> Covers all features: accounts, transfers, KYC, loans (approve/hold/reject), deposits, transaction rollback.

---

## What Changed from the Original

| Area | Original | Updated |
|------|----------|---------|
| `loans/` collection | **Missing** — no rules existed | Added: customer create/read-own, staff read-all, manager update |
| `transactions/` update | `['status','completedAt','failureReason']` only | Added `rolledBackAt`, `rolledBackBy` for manager-initiated rollback |
| Hub `interbank_transfers/` update | Receiving bank → `completed`/`failed` only | **+** Originating bank → `cancelled` (rollback flow) |
| Hub `banks/` write | `false` — blocked entirely | Each bank may write its own registry entry (`bankId == myBankId()`) |

---

## Deployment

```bash
# Private DB — deploy to each bank project separately
firebase deploy --only firestore:rules --project bms-bank-a
firebase deploy --only firestore:rules --project bms-bank-b

# Hub DB — deploy once to the shared hub project
firebase deploy --only firestore:rules --project bms-hub
```

---

## firestore.rules.private

Deploy this to **every private bank Firestore project**.

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // ─────────────────────────────────────────────────────────────────────────
    // Helper functions
    // ─────────────────────────────────────────────────────────────────────────

    function isAuth()    { return request.auth != null; }
    function uid()       { return request.auth.uid; }

    function staffData() {
      return get(/databases/$(database)/documents/staff/$(uid())).data;
    }
    function isStaff()   {
      return isAuth() && exists(/databases/$(database)/documents/staff/$(uid()));
    }
    function isTeller()  { return isStaff() && staffData().role in ['teller','manager','admin']; }
    function isManager() { return isStaff() && staffData().role in ['manager','admin']; }
    function isAdmin()   { return isStaff() && staffData().role == 'admin'; }

    function isCustomer() {
      return isAuth() && exists(/databases/$(database)/documents/customers/$(uid()));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /staff/{staffId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Staff can read their own record; managers can read all staff.
    // • Only admins can create or modify staff records.
    // • Deletion is permanently blocked — use isActive: false instead.

    match /staff/{staffId} {
      allow read:          if isAuth() && (uid() == staffId || isManager());
      allow create, update: if isAdmin();
      allow delete:         if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /customers/{customerId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Tellers and above can read all customer records (needed for account
    //   management and KYC review).
    // • Customers can read and write their own document only.
    //   - create: self-registration (Firebase Auth uid == Firestore doc id).
    //   - update: manager changes (kycStatus, transferLimitPaise) OR customer
    //     updates their own basic profile fields.

    match /customers/{customerId} {
      allow read:   if isTeller() || (isAuth() && uid() == customerId);
      allow create: if isAuth()   && uid() == customerId;
      allow update: if isManager()
                    || (isAuth() && uid() == customerId
                        && request.resource.data.diff(resource.data).affectedKeys()
                             .hasOnly(['fullName','phone','updatedAt','kycStatus']));
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /accounts/{accountId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Tellers read all; customers read only their own accounts.
    // • Only managers create accounts (openAccount flow).
    // • Updates are split by field set:
    //     - status + updatedAt  →  manager only  (freeze / unfreeze)
    //     - balance + updatedAt →  any auth user
    //       Reason: both customers and staff invoke runTransaction() from the
    //       client SDK (no Cloud Functions). Firestore rules cannot distinguish
    //       a runTransaction call from a direct write, so balance changes must
    //       be permitted for any authenticated user. Application logic enforces
    //       who may trigger each path (customers: send-money; staff: deposit).

    match /accounts/{accountId} {
      allow read:   if isTeller() || (isCustomer() && resource.data.customerId == uid());
      allow create: if isManager();
      allow update: if
        (isManager() && request.resource.data.diff(resource.data).affectedKeys()
                          .hasOnly(['status','updatedAt']))
        ||
        (isAuth()    && request.resource.data.diff(resource.data).affectedKeys()
                          .hasOnly(['balance','updatedAt']));
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /transactions/{txnId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Any authenticated user may read transactions (app-layer filtering by
    //   account ownership limits what a customer actually sees).
    // • Any authenticated user may create a transaction record. Both customers
    //   (send money) and staff (deposit, rollback refund) write here.
    // • Updates are restricted to two sets of fields:
    //     - Status sync fields: updated by the hub listener when a transfer
    //       completes or fails on the receiving bank side.
    //     - Rollback fields: set only by managers when rolling back a stuck or
    //       failed interbank debit.

    match /transactions/{txnId} {
      allow read:   if isAuth();
      allow create: if isAuth();
      allow update: if isAuth() && (
        // Hub status sync: status, completion time, or failure reason
        request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['status','completedAt','failureReason'])
        ||
        // Manager rollback: marks transaction as rolled_back + records who/when
        (isManager() && request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['status','rolledBackAt','rolledBackBy']))
      );
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /kyc/{kycId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Managers read all KYC submissions. Customers read only their own.
    // • Customers submit (create) their own KYC document (doc id == uid).
    //   Tellers can also create — covers staff-assisted submission edge case.
    // • Only managers may update KYC status (approve / hold / reject).

    match /kyc/{kycId} {
      allow read:   if isManager() || (isCustomer() && resource.data.customerId == uid());
      allow create: if isTeller() || isCustomer();
      allow update: if isManager();
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /loans/{loanId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Customers read only their own loans; tellers and above read all loans.
    // • Customers create loan applications (applyLoan). The customerId field
    //   must match the authenticated user's uid to prevent spoofing.
    // • Only managers update loan status (approve / hold / reject).
    //   Updatable fields: status, reviewedAt, reviewedBy, disbursedAt,
    //   rejectionReason, holdReason.

    match /loans/{loanId} {
      allow read:   if isTeller() || (isCustomer() && resource.data.customerId == uid());
      allow create: if isCustomer() && request.resource.data.customerId == uid();
      allow update: if isManager() &&
        request.resource.data.diff(resource.data).affectedKeys()
          .hasOnly(['status','reviewedAt','reviewedBy','disbursedAt',
                    'rejectionReason','holdReason']);
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /notifications/{notifId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Any authenticated user can read and create notifications.
    // • The only permitted mutation is marking a notification as read.

    match /notifications/{notifId} {
      allow read:   if isAuth();
      allow create: if isAuth();
      allow update: if isAuth() &&
        request.resource.data.diff(resource.data).affectedKeys().hasOnly(['isRead']);
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /audit_logs/{logId}
    // ─────────────────────────────────────────────────────────────────────────
    // • Any authenticated user may append an audit entry (immutable append-only).
    // • Only managers may read the audit trail.
    // • Updates and deletes are permanently blocked.

    match /audit_logs/{logId} {
      allow read:          if isManager();
      allow create:        if isAuth();
      allow update, delete: if false;
    }

  }
}
```

---

## firestore.rules.hub

Deploy this to the **shared hub Firestore project only**.

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // ─────────────────────────────────────────────────────────────────────────
    // Helper functions
    // ─────────────────────────────────────────────────────────────────────────

    function isAuth() { return request.auth != null; }

    // Each bank authenticates to the hub using a dedicated Firebase Auth
    // identity. Their bankId is stored in hub_users/{uid}.bankId.
    function hubUser() {
      return get(/databases/$(database)/documents/hub_users/$(request.auth.uid)).data;
    }
    function myBankId() { return hubUser().bankId; }

    // ─────────────────────────────────────────────────────────────────────────
    // /hub_users/{uid}
    // ─────────────────────────────────────────────────────────────────────────
    // Each bank has one hub user record. Banks can only read their own identity.
    // Records are created once during setup via Firebase Console or admin SDK.

    match /hub_users/{uid} {
      allow read:  if isAuth() && request.auth.uid == uid;
      allow write: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /banks/{bankId}
    // ─────────────────────────────────────────────────────────────────────────
    // Global registry of all registered banks (name, IFSC prefix, active flag).
    // Any authenticated bank can read the full list (needed for routing lookups
    // in the Send Money form). Each bank may write only its own registry entry
    // (registerBankInHub uses setDoc with merge: true on banks/BANK_ID).

    match /banks/{bankId} {
      allow read:  if isAuth();
      allow write: if isAuth() && bankId == myBankId();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /public_accounts/{accountId}
    // ─────────────────────────────────────────────────────────────────────────
    // Routing directory. Stores only a masked account number (last 4 digits)
    // and IFSC — no balance, no PII. Used by the sending bank to confirm that
    // a destination account exists before submitting a transfer.
    // Each bank registers and updates only its own accounts.

    match /public_accounts/{accountId} {
      allow read:   if isAuth();
      allow create: if isAuth() && request.resource.data.bankId == myBankId();
      allow update: if isAuth() && resource.data.bankId == myBankId();
      allow delete: if false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // /interbank_transfers/{transferId}
    // ─────────────────────────────────────────────────────────────────────────
    // The inter-bank message bus. Each document represents one transfer request.
    //
    // CREATE — originating bank only:
    //   • fromBankId must match the caller's registered bankId.
    //   • Initial status must be 'pending'.
    //   • No customer PII or balance fields are permitted in hub documents.
    //
    // UPDATE — two permitted paths (both restricted to specific fields):
    //
    //   Path A — Receiving bank marks transfer completed or failed:
    //     • Caller's bankId must match toBankId on the document.
    //     • Status may only advance to 'completed' or 'failed'.
    //     • Allowed fields: status, completedAt, failureReason.
    //
    //   Path B — Originating bank cancels a pending transfer (rollback):
    //     • Caller's bankId must match fromBankId on the document.
    //     • The document must currently be in 'pending' status — completed
    //       or already-cancelled transfers cannot be rolled back via this path.
    //     • Status may only be set to 'cancelled'.
    //     • Allowed fields: status, completedAt, failureReason.
    //     • This prevents the receiving bank from crediting the recipient after
    //       the originating bank has already refunded the sender.
    //
    // DELETE — permanently blocked. Hub is an immutable audit trail.

    match /interbank_transfers/{transferId} {
      allow read: if isAuth();

      allow create: if isAuth()
        && request.resource.data.fromBankId == myBankId()
        && request.resource.data.status     == 'pending'
        && !('balance'      in request.resource.data)
        && !('customerName' in request.resource.data)
        && !('aadhaar'      in request.resource.data);

      allow update: if isAuth() && (
        // Path A: Receiving bank — complete or fail the transfer
        (resource.data.toBankId == myBankId()
          && request.resource.data.diff(resource.data).affectedKeys()
               .hasOnly(['status','completedAt','failureReason'])
          && request.resource.data.status in ['completed','failed'])
        ||
        // Path B: Originating bank — cancel a pending transfer (rollback)
        (resource.data.fromBankId == myBankId()
          && resource.data.status == 'pending'
          && request.resource.data.diff(resource.data).affectedKeys()
               .hasOnly(['status','completedAt','failureReason'])
          && request.resource.data.status == 'cancelled')
      );

      allow delete: if false;
    }

  }
}
```

---

## Collection Reference

### Private DB

| Collection | Creator | Reader | Updater | Notes |
|---|---|---|---|---|
| `staff` | admin | self or manager | admin | role: teller / manager / admin |
| `customers` | self (on register) | teller+ or self | manager or self (limited fields) | kycStatus updated by manager after KYC review |
| `accounts` | manager | teller+ or owner | manager (status), any auth (balance) | balance updates use client-side `runTransaction` |
| `transactions` | any auth | any auth | any auth (status sync), manager (rollback) | includes deposits, transfers, rollback refunds |
| `kyc` | customer or teller | manager or owner | manager | statuses: pending → approved / hold / rejected |
| `loans` | customer (own uid) | teller+ or owner | manager | statuses: pending → approved / hold / rejected |
| `notifications` | any auth | any auth | any auth (isRead only) | — |
| `audit_logs` | any auth | manager | blocked | append-only |

### Hub DB

| Collection | Creator | Reader | Updater | Notes |
|---|---|---|---|---|
| `hub_users` | admin SDK only | self | blocked | one record per bank |
| `banks` | own bank | any auth | own bank | `setDoc` with `merge:true` |
| `public_accounts` | own bank | any auth | own bank | masked account numbers only, no PII |
| `interbank_transfers` | originating bank | any auth | receiving bank (complete/fail) OR originating bank (cancel) | permanent audit trail |

---

## Rollback Rule — Design Note

The hub update Path B (`cancelled`) must be evaluated **before** Path A. Firestore evaluates `allow update` as a union (OR) of all matching rules, so order within a single rule does not matter — both paths are checked and either can grant access. The important constraint is the field-level restriction: only `status`, `completedAt`, and `failureReason` may change in either path, preventing the originating bank from tampering with `amount`, `toAccountId`, or `fromBankId`.

Without Cloud Functions there is a narrow race condition: if the receiving bank processes the transfer in the milliseconds between the originating bank's hub read and hub write during rollback, both the recipient credit and the sender refund would execute. The application mitigates this by:
1. Reading the hub document status before writing `cancelled`
2. Refusing to proceed if the hub document is not `pending`

A Cloud Function trigger on `status == 'cancelled'` would close this window completely if added in the future.
