# VouchTribe

A creator-review platform covering membership applications, collaboration reviews, brand claims and moderation. The app uses Next.js App Router and Supabase/PostgreSQL.

![VouchTribe public home with its creator collaboration review interface](docs/overview.png)

## Follow a review

A creator applies for membership, signs in and submits a review of a collaboration. A moderator evaluates the submission. The public review view exposes approved, visible records and omits the reviewer's account ID. Brand representatives have a separate claim and response workflow.

```mermaid
flowchart LR
    A[Creator application] --> M[Membership review]
    M --> S[Submit collaboration review]
    S --> Q[Moderation queue]
    Q -->|Approved| P[Published review]
    C[Verified brand claim] --> B[Brand response]
    P --> B
```

<details><summary>View a submitted creator application</summary>

![Creator membership form populated with fictional details](docs/creator-application.png)

![Confirmation after saving a fictional creator application to a local PostgreSQL database](docs/application-received.png)

</details>

## Open the public UI

Use Node 22.12+.

```sh
npm ci
npm run dev
```

Open **http://localhost:3000** and explore the home page, guidelines, **How it works** and the application form. Membership, reviews and moderation require a Supabase instance.

## Run database-backed features locally

With Docker and the Supabase CLI installed, run `supabase init` and `supabase start` in this checkout. A fresh local stack applies the included migrations. Get the local API URL and keys from `supabase status`. Put the local values of `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and the server-only `SUPABASE_SERVICE_ROLE_KEY` in your ignored `.env.local`, then restart Next.js. The migrations create a private, size-limited evidence bucket. Use synthetic accounts and files when exploring the role-specific flows.

## Source layout

| Source | Responsibility |
| --- | --- |
| [App routes](app/) | Public pages, creator accounts, brand portal and admin screens. |
| [API handlers](app/api/) | Application, moderation and account actions. |
| [Supabase adapters](lib/supabase/) | Browser, session and server-only clients. |
| [SQL migrations](supabase/migrations/) | Tables, role policies, review projections, claims and notification settings. |

## Verify

```sh
npm run build
python3 scripts/check_migrations.py
```

The database check uses local PostgreSQL executables (`initdb`, `pg_ctl`, `psql`) to apply every migration against a temporary database with minimal Supabase auth and storage schema stubs. It submits a fictional review, approves it and removes it, checking what is visible at each step.
