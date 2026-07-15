# RentMate AI

AI-powered rental platform that matches tenants with rooms and flatmates using compatibility scoring.

## Architecture

```
┌─────────────┐     REST / WebSocket     ┌───────────────┐      Mongoose      ┌────────────────┐
│   Frontend   │ ◄─────────────────────► │    Backend     │ ◄───────────────► │  MongoDB Atlas  │
│   (Vercel)   │    VITE_BACKEND_URL     │   (Render)     │    MONGODB_URI    │   (Database)    │
└─────────────┘                          └───────────────┘                    └────────────────┘
```

| Layer | Tech | Deploy |
|-------|------|--------|
| Frontend | React 19, Vite, Tailwind CSS, shadcn/ui | Vercel |
| Backend | Node.js, Express, Socket.IO | Render |
| Database | MongoDB | MongoDB Atlas |

## Quick Start

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
cp .env.example .env   # edit with your values
npm run dev            # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # edit VITE_BACKEND_URL
npm run dev            # http://localhost:5173
```

## Project Structure

```
RentMate_AI/
├── backend/            # Express API server
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── sockets/
│   ├── .env.example
│   └── package.json
├── frontend/           # React SPA
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── pages/
│   │   │   ├── services/
│   │   │   └── context/
│   │   └── components/ui/
│   ├── .env.example
│   └── package.json
├── DEPLOYMENT.md       # Production deployment guide
└── README.md
```

## Features

- **Room Listings** - Property owners list rooms with details, photos, amenities
- **Tenant Matching** - AI-powered compatibility scoring between tenants and listings
- **Interest System** - Tenants express interest, owners accept/reject
- **Real-time Chat** - Socket.IO messaging between matched tenants and owners
- **Notifications** - In-app + email notifications for key events
- **Role-based Access** - Tenant, Owner, and Admin roles with protected routes
- **Admin Dashboard** - Platform analytics, user management

## API Documentation

See [backend/README.md](backend/README.md) for complete API endpoint reference.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for step-by-step deployment to Vercel, Render, and MongoDB Atlas.

## License

ISC
