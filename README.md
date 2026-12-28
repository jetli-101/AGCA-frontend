# AGCA-frontend

Web dashboard for SmoothSurf AI, a client acquisition platform. It talks to [AGCA-backend](https://github.com/jetli-101/AGCA-backend).

## Stack

Next.js 16 (Pages Router), React 19, TypeScript, Redux Toolkit, Tailwind CSS 4, Recharts.

## Features

- Leads, companies, clients and sales pipeline
- AI command centre, agents, workflows and voice
- Discovery, buying signals, website and competitor intelligence
- Outreach, follow-ups and proposals
- Analytics and revenue
- Users, roles, groups, modules, audit logs and system health

## Setup

```bash
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

Open http://localhost:3000. The backend must be running.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint the code |

## Layout

- `src/pages/` routes
- `src/components/` shared UI and layouts
- `src/redux/` store and slices
- `src/utils/` API client
