# Rendezvous ’26 — Web app flow chart

The web app now has a real **client → API → data** pipeline. All data is dummy data held in memory by the Next.js route handlers, so no external service is required.

## 1. Architecture

```mermaid
flowchart LR
    U[User / browser] --> P[App Router screen<br/>app/**/page.tsx]
    P --> C[API client<br/>lib/api.ts]
    C --> R[Route handlers<br/>app/api/**/route.ts]
    R --> M[Dummy data store<br/>lib/mock-data.ts]
    M --> R --> C --> P --> U

    C -. Bearer token .-> S[lib/storage.ts<br/>localStorage]
    A[lib/auth.tsx<br/>AuthProvider] -. reads token .-> S
    G[components/AuthGuard.tsx] -. uses .-> A
```

## 2. Sign-in (dummy participants)

```mermaid
sequenceDiagram
    participant U as User
    participant L as /login
    participant A as lib/api.ts
    participant V as /api/users/verify
    participant S as localStorage
    participant O as /onboarding

    U->>L: Enter Participant ID
    L->>L: extractJamiaNo(value)
    L->>A: POST /api/users/verify { jamiaNo }
    A->>V: JSON + Bearer (if present)
    V-->>A: { status, token, student }
    A-->>L: VerifyResponse
    L->>S: saveStudent(token, student)
    L->>L: refreshAuth() + updateProfile()
    L->>O: router.push('/onboarding')
```

Demo IDs: `2025JM122`, `2025JM118`, `2025JM131`.

## 2a. Card scan

```mermaid
flowchart TD
    SC[/scan] --> CAM[QrScanner<br/>camera + jsQR]
    CAM --> RAW{Decoded payload}
    RAW --> QJ[lib/qr.ts extractJamiaNo<br/>bare ID / card URL / JSON]
    QJ --> V[POST /api/users/verify]
    V --> OK{status + token?}
    OK -- yes --> SAVE[Save student + token]
    SAVE --> ONB[/onboarding]
    OK -- no --> LOGIN[/login<br/>type the ID instead]
    CAM -. demo scan .-> DEMO[2025JM122 payload]
    DEMO --> QJ
```

## 2b. My programs

```mermaid
flowchart LR
    P[/programs] --> C{local cache<br/>programs_cache_&lt;jamiaNo&gt;}
    C -- hit --> R[Render cached list]
    C -- miss --> G[GET /api/programs/programlist/:jamiaNo]
    G --> R
    R --> RM{Remove / Undo}
    RM -->|Remove| U[DELETE /api/events/:id/register]
    RM -->|Undo| A[POST /api/events/:id/register]
    RM -->|guest fallback| PS[prototype-store]
    P --> REF[Refresh button]
    REF --> G
```

## 3. Event discovery and QR registration

```mermaid
flowchart TD
    E[/event] --> FE[GET /api/events]
    E --> FR[GET /api/events/my/registrations]
    FE --> L1[Merge into card list]
    FR --> L1
    L1 --> D{Details opened?}
    D -- yes --> M[Detail modal]
    M --> Q{Already registered?}
    Q -- no --> S[Scan venue QR]
    S --> V{QR == event.id?}
    V -- yes --> POST[POST /api/events/:id/register]
    V -- no --> ERR[Show mismatch message]
    POST --> OK[Show registered state]
    Q -- yes --> DEL[DELETE /api/events/:id/register]
    DEL --> CANCEL[Show cancelled message]
```

## 4. Glocal Points claim

```mermaid
flowchart TD
    G[/glocal-events] --> GA[GET /api/glocal/activities]
    G --> GW[GET /api/glocal/wallet]
    GA --> ROAD[Points roadmap]
    GW --> BAL[Header balance]
    ROAD --> N{Node status}
    N -- locked --> LOCK[Show unlock message]
    N -- active/upcoming --> OPEN[Open activity sheet]
    OPEN --> REG{Requires event registration?}
    REG -- yes --> EV[Go to /event?eventId=...]
    REG -- no --> SCAN[Scan activity QR]
    SCAN --> CLAIM[POST /api/glocal/claim<br/>or /api/glocal/welcome-reward]
    CLAIM --> ADD[Add points to wallet<br/>+ transaction]
    ADD --> ROAD
```

## 5. Redeem QR

```mermaid
sequenceDiagram
    participant U as User
    participant R as /glocal-redeem
    participant G as lib/glocal.ts
    participant Q as /api/glocal/redeem-qr
    participant M as Dummy data store

    U->>R: Open from Home / Wallet / Store checkout
    R->>G: generateRedeemQr()
    G->>Q: POST
    Q->>M: createRedeemToken(jamiaNo)
    M-->>Q: { qrToken, expiresAt }
    Q-->>G: envelope
    G-->>R: seed the secure QR
    R->>U: Show QR + 60s countdown
    U->>R: Generate new QR
    R->>Q: POST again → new token
```

## 6. Guest results

```mermaid
flowchart LR
    GR[/guestresult] --> LB[GET /api/leaderboard]
    GR --> RS[GET /api/results]
    LB --> L[Team points + donut]
    RS --> R[Search / filter / expand winners]
    R --> MORE[Show more pagination]
    GR --> REF[Refresh button]
    REF --> LB
    REF --> RS
```

## 6a. Notifications

```mermaid
flowchart LR
    N[/notifications] --> T{Token saved?}
    T -- no --> PS[prototype-store fallback]
    T -- yes --> G[GET /api/notifications]
    G --> L[Render list + unread count]
    L --> MR[Mark one read<br/>PATCH /api/notifications/:id/read]
    L --> MA[Mark all read<br/>POST /api/notifications/read-all]
    L --> CL[Clear list<br/>client-side]
```

## 6b. Android-app legacy endpoints

The reference app also calls PHP-style endpoints. The web app exposes dummy
equivalents so those flows keep working:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/programs/programlist/:jamiaNo` | Registered programs for a participant |
| `GET /api/programs/action.php` | Legacy program list |
| `GET /api/results/action.php?action=resultCheck&program=` | Winners for a program |
| `GET /api/campus_points/actions.php` | Campus/house standings |
| `POST /api/notifications/register` | Device token registration (no-op) |

## 7. Shared state rule

```mermaid
flowchart TD
    A[API response arrives] --> S{Status ok?}
    S -- yes --> C[Update screen state from API]
    S -- no --> K[Keep existing prototype-store data]
    C --> UI[Render]
    K --> UI
```

Every wired screen keeps the original in-memory `lib/prototype-store.tsx` values as a fallback, so the UI still works if an API call fails.

## File map

| Concern | File |
| --- | --- |
| Dummy fixtures + in-memory mutations | `lib/mock-data.ts` |
| HTTP client and endpoint list | `lib/api.ts` |
| localStorage contract | `lib/storage.ts` |
| Auth context | `lib/auth.tsx` |
| Route guard | `components/AuthGuard.tsx` |
| Glocal API wrapper | `lib/glocal.ts` |
| General API wrapper | `lib/data-api.ts` |
| QR payload unwrapping | `lib/qr.ts` |
| API handlers | `app/api/**/route.ts` |
| Flow chart | `docs/FLOWCHART.md` |

> The dummy store lives in server memory. On Vercel, each serverless instance has its own copy; use a real database when moving beyond the prototype.
