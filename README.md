# Mouniya Fashion Shop — Backend

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure MongoDB Atlas
Open `.env` and replace the placeholder with your real Atlas connection string:

```env
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.XXXXX.mongodb.net/mouniya_fashion?retryWrites=true&w=majority
```

**How to get your Atlas URI:**
1. Go to https://cloud.mongodb.com
2. Click your Cluster → **Connect** → **Drivers** → **Node.js**
3. Copy the connection string and paste it in `.env`
4. Replace `<password>` with your Atlas user password

**Also allow your IP in Atlas:**
1. Go to **Network Access** in Atlas sidebar
2. Click **Add IP Address** → **Allow Access from Anywhere** (0.0.0.0/0)
3. Click **Confirm**

### 3. Start the server
```bash
node server.js
# or for auto-reload:
npm run dev
```

### 4. Open in browser
- Login page:    http://localhost:5000/login.html
- Signup page:   http://localhost:5000/signup.html
- Dashboard:     http://localhost:5000/dashboard.html

---

## 📁 Project Structure

```
mongo-backend-updated/
├── server.js               ← Express app entry point
├── .env                    ← Your environment variables (edit this!)
├── config/
│   └── db.js               ← MongoDB connection
├── models/
│   ├── User.js             ← User schema (name, email, phone, role...)
│   ├── Product.js
│   ├── Category.js
│   ├── CartItem.js
│   ├── Order.js
│   ├── ContactMessage.js
│   └── NewsletterSubscriber.js
├── controllers/
│   ├── userController.js   ← signup, login, getProfile...
│   ├── productController.js
│   └── ...
├── routes/
│   ├── userRoutes.js       ← POST /api/users/login, /api/users/signup
│   └── ...
├── middleware/
│   └── auth.js             ← JWT protect & adminOnly middleware
└── public/
    ├── login.html          ← Login page (connects to MongoDB)
    ├── signup.html         ← Signup page (saves user to MongoDB)
    └── dashboard.html      ← Dashboard (shows logged-in user data)
```

---

## 🔗 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/users/signup | Register a new user |
| POST | /api/users/login  | Login, returns JWT token |
| GET  | /api/users/me     | Get own profile (requires token) |
| PUT  | /api/users/me     | Update own profile (requires token) |

**Login request body:**
```json
{ "email": "you@example.com", "password": "yourpassword" }
```

**Signup request body:**
```json
{
  "name": "Ayesha Banu",
  "email": "you@example.com",
  "phone": "+91 98765 43210",
  "dateOfBirth": "2000-05-14",
  "gender": "female",
  "password": "yourpassword",
  "newsletterOptIn": true
}
```

---

## 🔐 Auth Flow (React app in `public/react-app`)

1. **Signup** — collects Name, Email, Phone, Date of Birth, Gender, Password → saves the user in MongoDB (password is hashed with bcrypt, never stored in plain text) → redirects to the **Login** page.
2. **Login** — only asks for Email + Password → looks up the user in MongoDB and verifies the password hash. If it matches, the backend issues a JWT and the React app **redirects the browser to your separate Mouniya Fashion Shop frontend project**, carrying the session in the URL.
3. **Your main frontend** needs a small "callback" route to catch that session and store it in its own `AuthContext`/localStorage.

### Configure where Login redirects to
In `public/react-app/.env` (copy from `.env.example`):
```env
VITE_FRONTEND_URL=http://localhost:5173
```
Set this to wherever your main storefront app actually runs (dev port or production domain).

### Add this to your MAIN frontend project (not this repo)
Create a page/route at `/auth/callback` that reads the session, saves it, then cleans the URL:

```jsx
// src/pages/AuthCallback.jsx  (in your main Mouniya Fashion Shop frontend)
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // adjust to your context

export default function AuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setSession } = useAuth(); // implement/use whatever stores token+user

  useEffect(() => {
    const raw = params.get('session');
    if (raw) {
      try {
        const { token, user } = JSON.parse(atob(decodeURIComponent(raw)));
        setSession(token, user);            // save into AuthContext + localStorage
      } catch (e) {
        console.error('Invalid session payload', e);
      }
    }
    navigate('/', { replace: true });        // clean the URL, go to homepage
  }, []);

  return <p>Signing you in…</p>;
}
```

Register the route in your router:
```jsx
<Route path="/auth/callback" element={<AuthCallback />} />
```

That's it — login on the auth app will land users on your real storefront, already signed in.

---

## 👤 Viewing all registered users (and why you'll never see passwords)

Passwords are hashed with bcrypt **before** they ever reach MongoDB — this is a one-way transformation, so even opening the database directly in Compass only shows a scrambled string like `$2a$10$N9qo8u...`. There is no "view password" feature anywhere, by design — this protects your customers if your database is ever exposed.

What you CAN see: every user's **email, name, phone, date of birth, gender, role, newsletter status, and signup date.**

### Steps to view them:
1. Open the auth app (`http://localhost:3000`) → on the Login page, click **"Admin — view all users"**.
2. Sign in with an account that has `role: "admin"`.
3. You'll see a table of every registered user (no passwords shown).

### Making a user an admin (one-time, via MongoDB Compass)
1. Open MongoDB Compass → connect to your database → open the `users` collection.
2. Find the user you want to promote (search by email).
3. Edit their document and change `"role": "customer"` → `"role": "admin"`.
4. Save. They can now log in to the Admin page.
