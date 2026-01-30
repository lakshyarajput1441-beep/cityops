# Run CityOps locally

## 1. Install backend dependencies

```bash
cd backend
npm install
```

## 2. Start MongoDB (required for API)

- **Local:** Start MongoDB (e.g. run `mongod` or use MongoDB Compass).
- **Atlas:** In `backend/.env`, set `MONGO_URI` to your Atlas connection string.

## 3. Create admin user (once)

```bash
cd backend
node scripts/seedAdmin.js
```

Default login: **admin** / **admin123**.

## 4. Start the server

```bash
cd backend
npm start
```

Or from project root:

```bash
npm start
```

## 5. Open the site

In your browser go to: **http://localhost:5000**

- **Home** – Landing page  
- **Report Issue** – Submit a civic issue  
- **My Issues** – View all reported issues  
- **Admin Dashboard** – Login and manage/update issue status  

Admin login: **admin** / **admin123**
