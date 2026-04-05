# LeaveFlow — Vanilla Stack (HTML/CSS/JS + Node.js + MySQL)

## Prerequisites
- Node.js 18+
- MySQL running locally (port 3306)

## Setup

### 1. Configure Database
Edit `backend/.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=leave_management
```

### 2. Run Backend (serves frontend too)
```bash
cd backend
npm install
npm run dev
```

Open: http://localhost:5000

The database and tables are created automatically on first run.

## Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MySQL

## First Use
Register a manager account first, then register employee accounts.
The manager can review and approve/reject leave requests.
