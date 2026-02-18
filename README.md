# 🚀 FreelanceHub — Full Stack Freelance Marketplace

A complete Fiverr-like marketplace built with the MERN stack featuring real-time chat, Stripe payments, JWT auth, role-based dashboards, and more.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Tailwind CSS + React Hook Form + Yup |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (Access + Refresh Tokens) |
| Real-time | Socket.io |
| Payments | Stripe Checkout |
| File Upload | Multer |

---

## 📁 Project Structure

```
freelance-marketplace/
├── client/               # React frontend
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── context/      # AuthContext, SocketContext
│       ├── pages/        # All page components
│       └── utils/        # Axios instance
├── server/               # Express backend
│   ├── controllers/      # Business logic
│   ├── middleware/       # Auth, upload
│   ├── models/           # Mongoose schemas
│   └── routes/           # API routes
└── package.json          # Root scripts
```

---

## ⚙️ Setup & Installation

### 1. Clone and install dependencies
```bash
git clone <your-repo>
cd freelance-marketplace
npm run install-all
```

### 2. Configure environment variables

In `/server`, copy `.env.example` to `.env` and fill in:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/freelance-marketplace
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_refresh_secret_key
STRIPE_SECRET_KEY=sk_test_xxxxx       # From Stripe dashboard
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Run the app
```bash
# From root directory — starts both server and client
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh | Refresh access token |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Get current user |

### Gigs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/gigs | List gigs (with filters) |
| GET | /api/gigs/:id | Get single gig |
| GET | /api/gigs/my | My gigs (freelancer) |
| POST | /api/gigs | Create gig |
| PUT | /api/gigs/:id | Update gig |
| DELETE | /api/gigs/:id | Delete gig |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/orders | My orders |
| GET | /api/orders/:id | Order detail |
| PUT | /api/orders/:id/status | Update status |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/messages/conversations | All conversations |
| GET | /api/messages/conversations/:userId | Get/create conversation |
| GET | /api/messages/:conversationId | Get messages |
| POST | /api/messages | Send message |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/reviews/gig/:gigId | Gig reviews |
| POST | /api/reviews | Create review |
| DELETE | /api/reviews/:id | Delete review |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/create-checkout-session | Start Stripe checkout |
| GET | /api/payments/confirm | Confirm payment |

---

## ✨ Features

- ✅ Register as **Client** or **Freelancer**
- ✅ JWT auth with **access + refresh tokens**
- ✅ Freelancers can **create, edit, delete gigs** with images
- ✅ Clients can **browse, search, and filter gigs**
- ✅ **Stripe Checkout** for payments
- ✅ **Order management** with status tracking (Pending → In Progress → Delivered → Completed)
- ✅ **Real-time chat** with Socket.io + typing indicators
- ✅ **Reviews & ratings** on completed orders
- ✅ **Role-based dashboards** (different views for client/freelancer)
- ✅ **Admin panel** to manage users and gigs
- ✅ **Profile pages** with edit capabilities

---

## 💳 Stripe Setup

1. Create account at [stripe.com](https://stripe.com)
2. Get your **test secret key** from the dashboard
3. Add it to `server/.env` as `STRIPE_SECRET_KEY`
4. Use test card `4242 4242 4242 4242` with any future date and CVC

---

## 🌐 Deployment

### Backend (Render/Railway)
1. Push code to GitHub
2. Create new web service on Render
3. Set `Root Directory` to `server`
4. Add all environment variables from `.env`
5. Build command: `npm install`
6. Start command: `npm start`

### Frontend (Vercel/Netlify)
1. Set `Root Directory` to `client`
2. Build command: `npm run build`
3. Output directory: `build`
4. Add env variable: `REACT_APP_SERVER_URL=https://your-backend.onrender.com`

---

## 🔐 Making an Admin User

Run this in your MongoDB shell or Compass:
```js
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { isAdmin: true } }
)
```

---

## 📦 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend |
| `npm run server` | Start backend only |
| `npm run client` | Start frontend only |
| `npm run install-all` | Install all dependencies |
