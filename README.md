# NearByPrice - Find Nearby Shops. Compare Prices. Save Money.
### Deployment

The easiest Render setup is a single Node.js web service that serves both the API and the built React app.

### Render web service settings

- Root Directory: leave blank, or set it to the repo root if you are using a monorepo build.
- Build Command: `npm install --prefix server && npm install --prefix client && npm run build --prefix client`
- Start Command: `npm start --prefix server`

### Environment variables

Set these on the Render web service:

```ini
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-production-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Client API configuration

The frontend now defaults to `/api`, so it works when served from the same Render domain. If you deploy the client separately, you can still set:

```ini
VITE_API_BASE_URL=https://your-backend-service.onrender.com/api
```

### Deploy order

1. Create the MongoDB Atlas database and update `MONGODB_URI`.
2. Deploy the Render web service with the build and start commands above.
3. Confirm `GET /` returns the API welcome message and the frontend loads from the same domain.
4. If you want to keep uploads local instead of Cloudinary, make sure the host supports persistent storage.
│   ├── public/
│   ├── src/
│   │   ├── api/         # Axios api service config
│   │   ├── components/  # Navbar, Footer, Leaflet MapContainer
│   │   ├── context/     # AuthContext, LocationContext state
│   │   ├── layouts/     # Protected route layout templates
│   │   ├── pages/       # Home, SearchResults, Dashboards
│   │   ├── App.jsx      # Navigation routing mapping
│   │   ├── index.css    # Tailwind v4 theme settings
│   │   └── main.jsx     # App mounting wrapping Contexts
```

---

## Getting Started

### 1. Database Configuration
Rename/copy `.env.example` in the `server` folder to `.env` and configure your settings:
```ini
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/nearbyprice
JWT_SECRET=supersecretnearbypricekey12345
```

### 2. Seed Database
Run the seed script in the `server` folder to populate initial test accounts, categories, products, shops, and reviews:
```bash
cd server
npm run seed
```

### 3. Start Backend Server
```bash
cd server
npm run dev
```

### 4. Start React Frontend Client
```bash
cd client
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Seed Authentication Logins

You can log in and test different user dashboards using these seeded credentials:

| Account Type | Email Address | Password | Details |
| :--- | :--- | :--- | :--- |
| **Customer** | `amit@gmail.com` | `password123` | Amit Sharma (Write reviews, add wishlist) |
| **Shopkeeper 1** | `ramesh@gmail.com` | `password123` | Ramesh Kumar (Fresh Mart Store) |
| **Shopkeeper 2** | `sanjay@gmail.com` | `password123` | Sanjay Gupta (Grocery Hub) |
| **Admin** | `admin@gmail.com` | `adminpassword` | System Admin (Verify shops, manage categories) |

---

## Deployment

This project is set up as a split MERN app:

- Deploy the **server** as a Node.js service.
- Deploy the **client** as a static Vite app.
- Use **MongoDB Atlas** for the database.
- Use **Cloudinary** for image uploads if you want persistent hosted media.

### Server environment variables

Set these in your backend hosting service:

```ini
PORT=5005
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-production-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Client environment variables

Set this in your frontend hosting service:

```ini
VITE_API_BASE_URL=https://your-backend-service.onrender.com/api
```

### Deploy order

1. Create the MongoDB Atlas database and update `MONGODB_URI`.
2. Deploy the server first and confirm `GET /` returns the API welcome message.
3. Deploy the client and point `VITE_API_BASE_URL` to the live server URL.
4. If you use local uploads, make sure the server host supports persistent storage or switch to Cloudinary.

### Frontend on Netlify

If you want to deploy only the frontend on Netlify and keep the API on Render or another host:

1. In Netlify, set the base directory to `client`.
2. Set the build command to `npm run build`.
3. Set the publish directory to `dist`.
4. Add this environment variable in Netlify:

```ini
VITE_API_BASE_URL=https://your-backend-service.onrender.com/api
```

5. Keep the `client/public/_redirects` file so React Router routes like `/search` and `/shop/:id` load correctly on refresh.
6. Make sure the backend CORS settings allow your Netlify domain.

### Notes

- The frontend should be built with `npm run build` inside `client/`.
- The backend starts with `npm run start` or `npm run dev` inside `server/`.
- If you want the app served from a single domain, I can also wire the Express server to serve the built client bundle.
