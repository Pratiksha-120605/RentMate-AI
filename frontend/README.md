# RentMate AI - Frontend

React-based dashboard for the RentMate AI platform. Built with React 19, React Router, Tailwind CSS, and shadcn/ui.

## Tech Stack

- **Framework:** React 19 + React Router v7
- **Build:** Vite 8 + TanStack Start (SSR shell)
- **Styling:** Tailwind CSS v4 + shadcn/ui (New York)
- **State:** React Context + TanStack React Query
- **Forms:** React Hook Form + Zod
- **Real-time:** Socket.IO Client
- **Deploy:** Vercel

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React contexts (Auth)
│   │   ├── data/           # Mock data (dev only)
│   │   ├── layouts/        # Page layouts
│   │   ├── lib/            # API client, socket, utils
│   │   ├── pages/          # Page components
│   │   │   ├── admin/      # Admin dashboard pages
│   │   │   ├── owner/      # Owner dashboard pages
│   │   │   └── tenant/     # Tenant dashboard pages
│   │   ├── router/         # Route definitions
│   │   ├── services/       # API service layer
│   │   └── types/          # TypeScript types
│   ├── components/ui/      # shadcn/ui primitives
│   └── styles.css          # Global styles
├── .env.example
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env

# 3. Edit .env with your backend URL

# 4. Start development server
npm run dev
```

The app starts at `http://localhost:5173`.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_BACKEND_URL` | Backend API base URL | `http://localhost:5000/api/v1` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Features

- **Tenant Dashboard** - Browse rooms, express interests, manage profile
- **Owner Dashboard** - Create listings, manage requests, view matches
- **Admin Dashboard** - Manage users, view platform activity
- **Real-time Chat** - Socket.IO powered messaging
- **Notifications** - Real-time in-app notifications
- **AI Match Scores** - Compatibility scoring between tenants and listings

## Deployment (Vercel)

1. Push to GitHub
2. Import repository on [vercel.com/new](https://vercel.com/new)
3. Set environment variable: `VITE_BACKEND_URL` = your Render backend URL + `/api/v1`
4. Deploy

See [DEPLOYMENT.md](../DEPLOYMENT.md) for detailed instructions.
