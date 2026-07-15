# RentMate AI - Deployment Guide

Step-by-step guide to deploy RentMate AI to production.

**Frontend:** Vercel
**Backend:** Render
**Database:** MongoDB Atlas

---

## 1. MongoDB Atlas (Database)

### Create Cluster
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and sign up/log in
2. Click **"Build a Database"**
3. Choose **FREE tier** (M0 Sandbox)
4. Select a cloud provider and region (closest to your users)
5. Click **"Create Cluster"**

### Create Database User
1. Go to **Database Access** (left sidebar)
2. Click **"Add New Database User"**
3. Choose **Password** authentication
4. Set username and a strong password (save these)
5. Under **Database User Privileges**, select **"Read and write to any database"**
6. Click **"Add User"**

### Whitelist IP Addresses
1. Go to **Network Access** (left sidebar)
2. Click **"Add IP Address"**
3. For development, click **"Allow Access from Anywhere"** (0.0.0.0/0)
4. For production, you can restrict to Render's IP ranges later
5. Click **"Confirm"**

### Get Connection String
1. Go to **Database** (left sidebar)
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Select **Node.js** and version **4.1 or later**
5. Copy the connection string
6. Replace `<password>` with your database user password

The URI looks like:
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/rentmate-ai?retryWrites=true&w=majority
```

---

## 2. Backend (Render)

### Prepare Repository
Ensure your code is pushed to GitHub with the latest changes.

### Create Web Service
1. Go to [render.com](https://render.com) and sign up/log in
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure the service:

| Setting | Value |
|---------|-------|
| **Name** | `rentmate-ai-backend` |
| **Region** | Closest to your users |
| **Branch** | `main` (or your deployment branch) |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `node src/server.js` |
| **Instance Type** | Free tier |

### Set Environment Variables
Click **"Advanced"** → **"Add Environment Variable"** for each:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or leave default) |
| `MONGODB_URI` | *(your MongoDB Atlas connection string)* |
| `JWT_SECRET` | *(generate with: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`)* |
| `JWT_EXPIRY` | `7d` |
| `FRONTEND_URL` | `https://your-app.vercel.app` *(set after frontend deploy)* |
| `SOCKET_CORS` | `https://your-app.vercel.app` *(same as FRONTEND_URL)* |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | *(your Gmail address)* |
| `SMTP_PASS` | *(Gmail App Password)* |
| `EMAIL_FROM` | `RentMate AI <noreply@yourdomain.com>` |

### Deploy
Click **"Create Web Service"**. Render will build and deploy automatically.

Once deployed, verify the health endpoint:
```
https://your-app.onrender.com/api/v1/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "...",
  "uptime": ...,
  "environment": "production",
  "database": "connected"
}
```

> **Note:** Render free tier spins down after inactivity. The first request after idle may take 30-50 seconds.

---

## 3. Frontend (Vercel)

### Create Project
1. Go to [vercel.com/new](https://vercel.com/new) and sign up/log in
2. Click **"Import Git Repository"**
3. Select your GitHub repository
4. Configure the project:

| Setting | Value |
|---------|-------|
| **Framework Preset** | `Other` |
| **Root Directory** | `frontend` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### Set Environment Variables
Go to **Settings** → **Environment Variables**:

| Key | Value |
|-----|-------|
| `VITE_BACKEND_URL` | `https://your-app.onrender.com/api/v1` |

> Replace `your-app.onrender.com` with your actual Render service URL.

### Deploy
Click **"Deploy"**. Vercel will build and deploy.

Once deployed, visit your Vercel URL to verify the frontend loads.

---

## 4. Post-Deployment Checklist

### Update CORS URLs
After both services are deployed, go back to **Render** and update:

| Variable | Value |
|----------|-------|
| `FRONTEND_URL` | `https://your-frontend.vercel.app` |
| `SOCKET_CORS` | `https://your-frontend.vercel.app` |

Render will auto-redeploy on env var changes.

### Verify Everything Works
1. **Health check:** `GET https://your-backend.onrender.com/api/v1/health` → 200 OK
2. **Register:** Create a new account on the frontend
3. **Login:** Log in with the new account
4. **Browse listings:** Navigate to the listings page
5. **Create listing:** (as owner) Create a new listing
6. **Express interest:** (as tenant) Express interest in a listing
7. **Chat:** Send a message in the chat
8. **Notifications:** Check the notification bell

### Custom Domain (Optional)
**Vercel:**
1. Go to **Settings** → **Domains**
2. Add your custom domain
3. Configure DNS as instructed

**Render:**
1. Go to **Settings** → **Custom Domains**
2. Add your custom domain
3. Update `FRONTEND_URL` and `SOCKET_CORS` to use the new domain

---

## 5. Environment Variables Reference

### Backend (Render)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Server port |
| `NODE_ENV` | No | `development` | `production` enables optimizations |
| `MONGODB_URI` | **Yes** | - | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | - | Secret for JWT signing (min 32 chars) |
| `JWT_EXPIRY` | No | `7d` | Token expiration duration |
| `FRONTEND_URL` | **Yes** | - | Frontend origin for CORS |
| `SOCKET_CORS` | **Yes** | - | Socket.IO CORS origin |
| `SMTP_HOST` | No | - | Email SMTP host |
| `SMTP_PORT` | No | `587` | Email SMTP port |
| `SMTP_USER` | No | - | Email username |
| `SMTP_PASS` | No | - | Email password |
| `EMAIL_FROM` | No | - | Sender email address |

### Frontend (Vercel)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_BACKEND_URL` | No | `http://localhost:5000/api/v1` | Backend API base URL |

---

## 6. Troubleshooting

### CORS Errors
- Ensure `FRONTEND_URL` and `SOCKET_CORS` match your Vercel deployment URL exactly
- Must include `https://` and no trailing slash

### Database Connection Fails
- Verify `MONGODB_URI` has the correct password (URL-encoded if special chars)
- Ensure IP whitelist includes `0.0.0.0/0` on MongoDB Atlas
- Check that the database user has read/write permissions

### Socket.IO Not Connecting
- `SOCKET_CORS` must match the frontend URL
- Check that the frontend uses the correct `VITE_BACKEND_URL` (without `/api/v1` for socket)

### Render Free Tier Cold Start
- First request after inactivity takes 30-50 seconds
- Consider upgrading to a paid tier for production use

### Build Failures
- Ensure `engines.node` in `package.json` matches the Node.js version on Render
- Check build logs for missing dependencies

---

## 7. Production Hardening (Recommended)

- [ ] Generate a strong `JWT_SECRET` (64+ hex chars)
- [ ] Enable MongoDB Atlas network security (restrict IPs)
- [ ] Set up MongoDB Atlas backups
- [ ] Configure email with a real SMTP provider (not just Gmail)
- [ ] Add rate limiting to API endpoints
- [ ] Set up error monitoring (Sentry, LogRocket, etc.)
- [ ] Enable Vercel Analytics
- [ ] Set up CI/CD with GitHub Actions
