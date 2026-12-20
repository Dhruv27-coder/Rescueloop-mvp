# RescueLoop

RescueLoop is a surplus food redistribution platform, built for **Arbiter Hacks V1** (theme: *Rethinking Waste*).

Restaurants, hotels, college canteens and event organizers list surplus edible food. NGOs and volunteer teams find nearby listings, claim what they can collect in time, and mark the pickup as collected. Live totals on the Impact page come from the database.

## Main features

- **Real accounts:** email and password sign-up and sign-in through Supabase Auth. Users choose the Food Donor or NGO role at sign-up. Admin accounts are added by the RescueLoop team.
- **Donor workspace:** create donations, see active listings, see who claimed each donation, and see completed pickups in history.
- **NGO workspace:** browse available food, search and filter by category, sort by deadline, quantity or date, claim donations, and mark claims as collected.
- **Collection confirmation:** the `complete_claim` database function marks a claim as collected in one transaction. It checks that the caller is the NGO that made the claim.
- **Donation assistant:** a local, rule-based parser turns a plain sentence into donation fields. It is not generative AI and sends nothing to a server.
- **Impact dashboard:** shows live database totals, local browser activity, and clearly labelled sample charts in separate sections. Completed quantities are kept separate by unit.
- **Role-based routes:** donor, NGO and admin pages are protected in the app. The database enforces the real access rules with row-level security.
- **Privacy:** donor contact details are stored in a separate table and are visible only to the donor and the NGO that claimed the donation.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- React Router v7
- Supabase (PostgreSQL, Auth, REST API) through `@supabase/supabase-js`
- Lucide React icons
- Recharts

## Architecture and database overview

The app is a single-page React application. All data reads and writes go from the browser to Supabase with the public (anon) publishable key. Row-level security controls what each signed-in user can read and write.

Main database objects used by the app:

| Object | Purpose |
| --- | --- |
| `public.profiles` | One row per user: name, organization, email, role (`donor`, `ngo`, `admin`). Created on sign-up by a trigger. |
| `public.donations` | Food listings: donor id, organization name, food details, quantity, unit, pickup location and deadline, status (`available`, `claimed`, `completed`). Donor personal fields are not stored here. |
| `public.donation_contacts` | Private contact person, phone and email for each donation. Readable only by the donor and the claiming NGO. |
| `public.claims` | One claim per claimed donation: claiming NGO id and organization, claim time and completion time. |
| `public.activity_logs` | Activity records, including one completion entry per completed claim. |
| `public.complete_claim(uuid)` | SECURITY DEFINER function that marks a claim as collected. It checks the caller, locks rows, updates the claim and donation, and writes one activity log entry. |
| `public.impact_summary()` | Function that returns aggregate totals: donations by status, participating NGOs, and completed quantity per unit. It returns no personal data. |

Repository migrations in `supabase/migrations/`:

- `20261219_remove_donor_personal_fields.sql` — removes donor name and email from `donations` and updates the donation triggers.
- `20261219_complete_claim_rpc.sql` — adds the `complete_claim` function and its execute grants.

The base tables, row-level security policies, grants, triggers and the `impact_summary` function were set up earlier in the Supabase project. Their SQL is not yet part of this repository. Export them from Supabase before you publish or rebuild the database.

## Local installation

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
```

Create a `.env` file in the project root:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Then start the dev server:

```bash
npm run dev
```

Open `http://127.0.0.1:5173`.

Other commands:

```bash
npm run build    # type check + production build
npm run preview  # preview the production build
npm run lint     # oxlint
```

## Environment variables

| Name | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL. |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase publishable (anon) key. This key is public and safe in the browser when row-level security is on. |

Never use a service-role key in this app. Never commit `.env` or `.env.local`.

## Supabase configuration requirements

1. **Project:** create a Supabase project and copy the project URL and publishable key into `.env`.
2. **Database objects:** the project must contain the tables, RLS policies, grants, triggers and functions listed in the database overview. Apply the SQL files in `supabase/migrations/` in date order.
3. **Auth settings:** enable Email sign-in. Set the Site URL to your app URL. Add your app URL to the Redirect URLs so email confirmation links work.
4. **Admin user:** sign up as a donor or NGO, then set that profile's `role` to `admin` in the Supabase Table Editor or SQL Editor. The app does not allow admin sign-up.
5. **Security check:** row-level security must be enabled on all tables, and the `anon` role must not have direct table access. `complete_claim` and `impact_summary` must be executable only by `authenticated` users.

## Deployment

The project includes `vercel.json`. It rewrites all routes to `/index.html` so React Router links work on refresh.

1. Push the project to a GitHub repository. Do not commit `.env`.
2. In Vercel, import the repository. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project settings.
4. Deploy and copy the live URL.
5. In Supabase, open Authentication > URL Configuration. Set the Site URL and Redirect URLs to the live URL.
6. Test the live site with a new donor account and a new NGO account.

## Routes

| Path | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login`, `/register` | Public | Sign in and sign up with role selection |
| `/donor` | Donor | Statistics, active donations, donation history |
| `/donor/new` | Donor | Create a donation |
| `/donor/assistant` | Donor | Rule-based donation assistant |
| `/ngo` | NGO | Available donations, search, filters, claiming, my claims |
| `/impact` | Any signed-in role | Local activity, live database totals, labelled sample charts |
| `/admin` | Admin | Local and sample overview (demo data only) |

## Current limitations

- **Donation assistant:** uses a local rule-based parser. No generative AI or AI service is connected.
- **Food images:** the image picker gives a preview only. Images are not uploaded or stored in the database.
- **Admin dashboard:** shows only local and sample data. It does not read from the database.
- **Impact charts:** the charts and the "Sample impact" numbers are sample data and are labelled. Only the "Live impact" section shows real database totals.
- **Local activity:** calculated from donations stored in this browser only. It is not a global total.
- **Database schema files:** the base schema and RLS policies are not yet exported into `supabase/migrations/`.
- **Maps:** map-based pickup views are not included.
- **Availability:** first-come claiming. There are no pickup time slots, notifications or chat.
