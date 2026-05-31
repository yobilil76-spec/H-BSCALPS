# Security Specification & Threat Model (TDD)

## 1. Data Invariants

- **User Profiles (`/users/{uid}`)**:
  - A user profile can only be read and written by its owner.
  - Users are forbidden from changing their own `role` field.
  
- **Broker Gateways (`/brokers/{id}`)**:
  - A gateway bridge document cannot exist without a valid owner (`ownerId`) matching the authenticated user.
  - A user can only read, create, update, or delete their own brokers.
  - `createdAt` and `ownerId` are system-managed and immutable once established.

- **Quant Bots (`/bots/{id}`)**:
  - Each bot configuration is bound to a single user (`ownerId`). Only that user can read or modify it.
  - When creating a bot, the user must provide a valid referenced `brokerAccountId` that exists and they own.
  
- **Trade Positions (`/positions/{id}`)**:
  - Open positions belong to the user who owns the associated bot and broker account.
  
- **Closed Trades Log (`/history/{id}`)**:
  - Closed trades can only be created by the owner. Once written, they are immutable (`update` and `delete` are forbidden to prevent history revisionism).

- **Global Options & News (`/options/{id}`, `/news/{id}`)**:
  - These collections contain global or system-wide data. Authenticate users are granted `read` access. Only system administrators can update or write to them.

---

## 2. The "Dirty Dozen" Payloads (Attacks)

Here are 12 malicious payload profiles designed to exploit potential vulnerabilities:

1. **Privilege Escalation**:
   - *Attack*: Create a profile at `/users/malicious_user` with `role: "ADMIN"`.
   - *Security Expectation*: Rejected as the user cannot self-assign roles or modify administrative privileges.

2. **Cross-Tenant Broker Hijack**:
   - *Attack*: Modifying an existing broker at `/brokers/broker_abc` belonging to user `victim_1` with user credentials of `hacker_2`.
   - *Security Expectation*: Rejected because `existing().ownerId == request.auth.uid` is enforced.

3. **Owner Identity Spoofing (Create)**:
   - *Attack*: Constructing a new bot config at `/bots/bot_xyz` with payload `ownerId: "victim_user_123"`.
   - *Security Expectation*: Rejected as `incoming().ownerId == request.auth.uid` must be verified.

4. **Owner Identity Spoofing (Update)**:
   - *Attack*: Updating a bot config to change `ownerId` to another user.
   - *Security Expectation*: Rejected because `incoming().ownerId == existing().ownerId` is immutable.

5. **Resource Poisoning (Junk ID)**:
   - *Attack*: Target transaction write on `/brokers/very_long_non_alphanumeric_junk_key_longer_than_256_chars_$$%!_!!`.
   - *Security Expectation*: Forbidden by strict `isValidId()` check on the document ID.

6. **DDoS String Overlord (Denial of Wallet)**:
   - *Attack*: Writing a custom broker with `brokerName` set to a 2MB base64 arbitrary text binary.
   - *Security Expectation*: Prevented by strict length checks (`brokerName.size() <= 64`).

7. **History Modification (Closed Trade Delete)**:
   - *Attack*: hacker attempts to purge unprofitable trade history by deleting records from `/history/{id}`.
   - *Security Expectation*: Forbidden. Deleting completed history logs is permanently blocked.

8. **History Alteration (Closed Trade Update)**:
   - *Attack*: hacker attempts to change trade payout `pnl` inside `/history/{id}` from negative to positive.
   - *Security Expectation*: Forbidden. Updates to finalized history logs are blocked.

9. **Global System Lockout Bypass**:
   - *Attack*: A regular user attempts to turn off the emergency `globalKillSwitch` at `/options/emergency`.
   - *Security Expectation*: Rejected since only verified admins can modify global system controls.

10. **Shadow Key Injections (Ghost Fields)**:
    - *Attack*: Saving a bot document with dynamic unmapped parameters (e.g. `isVerifiedBySystem: true`).
    - *Security Expectation*: Forbidden by exact keys count matching and `.keys().hasAll()` validation.

11. **Immutability Breach on Broker accounts**:
    - *Attack*: Change `createdAt` on an existing gateway account config.
    - *Security Expectation*: Rejected since `incoming().createdAt == existing().createdAt` is enforced.

12. **Null/Undefined Type Spoofing**:
    - *Attack*: Injecting arrays or null values into fields that expect primitives (e.g. setting `spreadLimit: [1.2, 5.0]`).
    - *Security Expectation*: Blocked by strict standard type checks (e.g., `data.spreadLimit is number`).
