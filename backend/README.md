# RentMate AI - Backend

REST API backend for the RentMate AI platform. Built with Node.js, Express, MongoDB, and Socket.IO.

## Tech Stack

- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **Real-time:** Socket.IO
- **Email:** Nodemailer (SMTP)

## Project Structure

```
backend/
├── src/
│   ├── app.js              # Express app setup & middleware
│   ├── server.js            # Entry point (HTTP + Socket.IO)
│   ├── config/
│   │   ├── db.js            # MongoDB connection
│   │   └── env.js           # Environment variable loader
│   ├── controllers/         # Request handlers
│   ├── middlewares/          # Auth, error handler
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API route definitions
│   ├── services/            # Business logic
│   ├── sockets/             # Socket.IO event handlers
│   ├── prompts/             # AI prompt templates
│   └── utils/               # Logger, email transporter
├── .env.example
├── package.json
└── README.md
```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env

# 3. Edit .env with your values (MongoDB URI, JWT_SECRET, etc.)

# 4. Start development server
npm run dev
```

The server starts at `http://localhost:5000`.

## API Endpoints

All routes are prefixed with `/api/v1`.

### Health
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/health` | No | Server health check |

### Auth & Users (`/users`)
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| `POST` | `/register` | No | - | Register new user |
| `POST` | `/login` | No | - | Login |
| `GET` | `/me` | JWT | Any | Get own profile |
| `PUT` | `/me` | JWT | Any | Update own profile |
| `GET` | `/me/tenant-profile` | JWT | Any | Get tenant profile |
| `PUT` | `/me/tenant-profile` | JWT | Any | Save tenant profile |
| `GET` | `/:id` | JWT | Any | Get user by ID |
| `GET` | `/` | JWT | Admin | List all users |
| `POST` | `/:id/suspend` | JWT | Admin | Suspend user |
| `DELETE` | `/:id` | JWT | Admin | Delete user |

### Listings (`/listings`)
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| `GET` | `/` | No | - | List (with filters) |
| `GET` | `/stats` | No | - | Listing statistics |
| `GET` | `/:id` | No | - | Get single listing |
| `POST` | `/` | JWT | Owner | Create listing |
| `GET` | `/owner/my-listings` | JWT | Owner | Owner's listings |
| `PUT` | `/:id` | JWT | Owner | Update listing |
| `DELETE` | `/:id` | JWT | Owner | Delete listing |
| `PATCH` | `/:id/fill` | JWT | Owner | Mark as filled |

### Interests (`/interests`)
| Method | Path | Auth | Role | Description |
|--------|------|------|------|-------------|
| `POST` | `/` | JWT | Any | Express interest |
| `PUT` | `/:id/status` | JWT | Owner | Accept/reject |
| `GET` | `/tenant/my-interests` | JWT | Tenant | Tenant's interests |
| `GET` | `/owner/my-interests` | JWT | Owner | Owner's interests |
| `GET` | `/stats` | JWT | Any | Interest stats |

### Chat (`/chat`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | JWT | List conversations |
| `POST` | `/messages` | JWT | Send message (REST) |
| `GET` | `/:chatId/messages` | JWT | Get messages |
| `GET` | `/unread-count` | JWT | Unread count |

### Notifications (`/notifications`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/` | JWT | List notifications |
| `PUT` | `/:id/read` | JWT | Mark one as read |
| `PUT` | `/read-all` | JWT | Mark all as read |
| `GET` | `/unread-count` | JWT | Unread count |

## Socket.IO Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `join_chat` | Client→Server | `chatId` | Join chat room |
| `send_message` | Client→Server | `{ chatId, message }` | Send message |
| `receive_message` | Server→Client | `{ _id, chatId, senderId, message, createdAt }` | Incoming message |
| `typing` | Both | `{ chatId, userId }` | Typing indicator |
| `stop_typing` | Both | `{ chatId, userId }` | Stop typing |

## Environment Variables

See `.env.example` for all required and optional variables.

**Required:**
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing (min 32 chars)

**Optional:**
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - `development` or `production`
- `FRONTEND_URL` - Frontend origin for CORS
- `SMTP_*` - Email service credentials

## Production

```bash
NODE_ENV=production node src/server.js
```

The `start` script runs in production mode by default.
