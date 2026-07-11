# NearByPrice - Find Nearby Shops. Compare Prices. Save Money.

NearByPrice is a MERN Stack web application designed to help users locate nearby stores selling their searched products at the lowest prices. It solves local inventory search problems by comparison rather than e-commerce transactions.

---

## Roles & Features

### 👤 Customer
- **Register / Log In**: Secure JWT authentication.
- **Search Catalog**: Input keyword search matching products dynamically.
- **Price Comparisons**: Compare prices listed by different sellers sorted by cheapest, nearest (geospatial), or ratings.
- **Interactive Map**: View shop location pins using Leaflet map coordinates.
- **Reviews**: Leave ratings and reviews for shops, instantly updating their average score.
- **Wishlist**: Save search results for scanning price drops.

### 🏪 Shopkeeper
- **Store Profile**: Manage address, operating hours, phone, and upload logo/banner pictures.
- **GPS Coordinates**: Detect store GPS location coordinates via browser geolocation.
- **Inventory Control**: Add catalog products to inventory, set custom prices, and edit stock levels.
- **Discounts & Deals**: Create promotional coupons (percentage or flat discounts) for customers.

### 👨💼 Admin
- **Verify Shops**: Approve pending store registration requests.
- **Manage Categories**: Create and delete category tags.
- **Global Catalog**: Add product items to the global lookup database.

---

## Folder Architecture

```
NearByPlace/
├── server/              # Node.js + Express API
│   ├── config/          # DB connection configurations
│   ├── controllers/     # Mongoose CRUD request logic
│   ├── middleware/      # Auth, role-validation, upload fallback middlewares
│   ├── models/          # Schemas (User, Shop, Category, Product, etc.)
│   ├── routes/          # REST Endpoint map routes
│   ├── uploads/         # Local file upload directory
│   ├── seed.js          # DB seeder script
│   └── server.js        # Server orchestrator
├── client/              # React + Vite + Tailwind Client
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
