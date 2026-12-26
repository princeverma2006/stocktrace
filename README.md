# StockTrace – Smart Inventory Management

React (Vite) frontend + Node/Express backend + MySQL.

## 1. Database
```
mysql -u root -p < database/stocktrace.sql
```


## 2. Backend (port 5000)
```
cd backend
npm install
cp .env.example .env      # then put your MySQL password in .env
npm start
```
On first start the server sets the demo password `admin123` for the seeded users.

## 3. Frontend (port 5173)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (Vite proxies `/api` to the backend).

## Demo logins (password: admin123)
| Role | Login |
|---|---|
| Admin (everything) | admin@stocktrace.com |
| 

## Modules
Login · Dashboard · Products (search/filter/CRUD) · Add/Edit Product · Stock In/Out (transactional, blocks negative stock) · Low Stock Alerts · Activity History · Reports (date range + CSV export) · Vendors · Users (admin) · Settings (change password)

## Customising for your MySQL
Change connection values in `backend/.env`. Table/column names are in `database/stocktrace.sql`; queries live in `backend/server.js`.
